import "server-only"

import { ObjectId } from "mongodb"
import type Stripe from "stripe"

import { db } from "./db"
import { normalizeVendorPlan } from "./plans"
import { getStripe } from "./stripe"
import { recordPaidTransaction } from "./transactions"

/**
 * Subscription states that keep Premium access while the paid period lasts.
 * `past_due` is included so a failed renewal does not cut access before the
 * already-paid period ends; Stripe keeps retrying the payment meanwhile.
 */
const PREMIUM_STATUSES = new Set(["active", "trialing", "past_due"])

type VendorSubscriptionDocument = {
  role?: string | null
  plan?: string | null
  name?: string | null
  email?: string | null
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  subscriptionStatus?: string | null
  subscriptionCurrentPeriodEnd?: Date | null
  subscriptionCancelAtPeriodEnd?: boolean | null
}

export type SubscriptionSyncResult = {
  status: "synced" | "ignored" | "unknown-vendor"
  /** Vendor the subscription belongs to, when it was verified. */
  vendorId?: string
}

function customerIdOf(subscription: Stripe.Subscription) {
  return typeof subscription.customer === "string"
    ? subscription.customer
    : subscription.customer.id
}

/**
 * End of the paid period. Current Stripe API versions expose it per
 * subscription item; older payloads had it on the subscription itself.
 */
export function getSubscriptionPeriodEnd(
  subscription: Stripe.Subscription
): Date | null {
  const ends = (subscription.items?.data ?? [])
    .map((item) => item.current_period_end)
    .filter((value): value is number => typeof value === "number")

  const legacy = (
    subscription as unknown as { current_period_end?: number }
  ).current_period_end

  if (typeof legacy === "number") {
    ends.push(legacy)
  }

  if (ends.length === 0) {
    return null
  }

  return new Date(Math.max(...ends) * 1000)
}

/** Subscription id attached to an invoice, across Stripe API versions. */
export function subscriptionIdFromInvoice(
  invoice: Stripe.Invoice
): string | null {
  const subscription = invoice.parent?.subscription_details?.subscription

  if (subscription) {
    return typeof subscription === "string" ? subscription : subscription.id
  }

  const legacy = (
    invoice as unknown as {
      subscription?: string | Stripe.Subscription | null
    }
  ).subscription

  return legacy ? (typeof legacy === "string" ? legacy : legacy.id) : null
}

/**
 * Re-fetches a subscription from Stripe and stores its verified state on the
 * vendor document.
 *
 * Only server-side data is used: the vendor id comes from the subscription
 * metadata (written by our own checkout route), the subscription is read back
 * from Stripe instead of trusting the webhook payload, and the vendor must
 * exist in MongoDB with the vendor role and the matching Stripe customer.
 *
 * Because the latest Stripe state is always written, duplicate and
 * out-of-order webhook deliveries converge to the same result.
 */
export async function syncSubscription(
  subscriptionId: string
): Promise<SubscriptionSyncResult> {
  if (!subscriptionId) {
    return { status: "ignored" }
  }

  const subscription =
    await getStripe().subscriptions.retrieve(subscriptionId)

  return applySubscription(subscription)
}

async function applySubscription(
  subscription: Stripe.Subscription
): Promise<SubscriptionSyncResult> {
  const vendorId = subscription.metadata?.vendorId

  if (!vendorId || !ObjectId.isValid(vendorId)) {
    return { status: "ignored" }
  }

  const users = db.collection<VendorSubscriptionDocument>("user")
  const vendor = await users.findOne({ _id: new ObjectId(vendorId) })

  if (!vendor || vendor.role !== "vendor") {
    return { status: "unknown-vendor" }
  }

  const customerId = customerIdOf(subscription)

  // The subscription must belong to the customer stored for this vendor.
  if (vendor.stripeCustomerId && vendor.stripeCustomerId !== customerId) {
    return { status: "ignored" }
  }

  // Out-of-order safety: an old subscription must never overwrite a newer one
  // that already owns this account.
  if (
    vendor.stripeSubscriptionId &&
    vendor.stripeSubscriptionId !== subscription.id
  ) {
    const storedIsActive = PREMIUM_STATUSES.has(
      vendor.subscriptionStatus ?? ""
    )

    if (storedIsActive || subscription.status === "canceled") {
      return { status: "ignored" }
    }
  }

  const status = subscription.status
  const periodEnd = getSubscriptionPeriodEnd(subscription)
  const cancelAtPeriodEnd = subscription.cancel_at_period_end === true
  const periodValid = periodEnd
    ? periodEnd.getTime() > Date.now()
    : PREMIUM_STATUSES.has(status)
  const hasPremium = PREMIUM_STATUSES.has(status) && periodValid
  const wasPremium = normalizeVendorPlan(vendor.plan) === "premium"

  await users.updateOne(
    { _id: new ObjectId(vendorId) },
    {
      $set: {
        plan: hasPremium ? "premium" : "free",
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: status,
        subscriptionCurrentPeriodEnd: periodEnd,
        subscriptionCancelAtPeriodEnd: cancelAtPeriodEnd,
      },
    }
  )

  // The per-service plan snapshot follows the vendor plan so the two never
  // disagree (a downgrade must also clear the premium snapshot).
  if (wasPremium !== hasPremium) {
    await db
      .collection("services")
      .updateMany(
        { vendorId },
        { $set: { plan: hasPremium ? "premium" : "free" } }
      )
  }

  return { status: "synced", vendorId }
}

/**
 * Safety net for a missed `customer.subscription.deleted` webhook: a vendor
 * whose paid period is over loses Premium the next time the subscription page
 * is opened. Legacy one-time Premium accounts have no period end and are left
 * untouched for the pending migration.
 */
export async function expireSubscriptionIfNeeded(
  vendorId: string
): Promise<boolean> {
  if (!ObjectId.isValid(vendorId)) {
    return false
  }

  const users = db.collection<VendorSubscriptionDocument>("user")
  const _id = new ObjectId(vendorId)
  const vendor = await users.findOne({ _id })

  if (
    !vendor ||
    normalizeVendorPlan(vendor.plan) !== "premium" ||
    !vendor.stripeSubscriptionId ||
    !(vendor.subscriptionCurrentPeriodEnd instanceof Date) ||
    vendor.subscriptionCurrentPeriodEnd.getTime() > Date.now()
  ) {
    return false
  }

  await users.updateOne(
    { _id },
    { $set: { plan: "free", subscriptionStatus: "expired" } }
  )

  await db
    .collection("services")
    .updateMany({ vendorId }, { $set: { plan: "free" } })

  return true
}

/**
 * Records a paid subscription invoice once. The invoice id is the idempotency
 * key, so a repeated `invoice.paid` event cannot create a second transaction,
 * and an unpaid invoice is never recorded as paid.
 */
export async function recordSubscriptionInvoice(
  invoice: Stripe.Invoice,
  vendorId: string,
  eventId?: string | null
): Promise<"recorded" | "existing" | "ignored"> {
  if (
    !invoice.id ||
    invoice.status !== "paid" ||
    (invoice.amount_paid ?? 0) <= 0 ||
    !ObjectId.isValid(vendorId)
  ) {
    return "ignored"
  }

  const vendor = await db
    .collection<VendorSubscriptionDocument>("user")
    .findOne(
      { _id: new ObjectId(vendorId) },
      { projection: { name: 1, email: 1 } }
    )

  if (!vendor) {
    return "ignored"
  }

  const paymentIntent = (
    invoice as unknown as {
      payment_intent?: string | { id: string } | null
    }
  ).payment_intent

  const { created } = await recordPaidTransaction({
    invoiceId: invoice.id,
    subscriptionId: subscriptionIdFromInvoice(invoice),
    eventId,
    paymentIntentId:
      typeof paymentIntent === "string"
        ? paymentIntent
        : paymentIntent?.id ?? null,
    vendorId,
    vendorName: vendor.name?.trim() || "WedPlan vendor",
    vendorEmail: vendor.email ?? "",
    amount: invoice.amount_paid,
    currency: invoice.currency ?? "usd",
    description: "WedPlan Premium - monthly subscription",
  })

  return created ? "recorded" : "existing"
}
