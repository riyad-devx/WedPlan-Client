import { ObjectId } from "mongodb"

import { db } from "./db"
import { getPremiumPrice, getStripe, PREMIUM_PRICE_ID } from "./stripe"
import { recordPaidTransaction } from "./transactions"
import type { ServiceDocument } from "./services"

/**
 * Switches a vendor to the Premium plan. Service snapshots keep their own
 * `plan` field, so existing listings are updated as well to make the premium
 * badge effective right away. Only the plan field is touched, and repeated
 * calls are safe (the one-time payment is permanent).
 */
export async function upgradeVendorToPremium(
  vendorId: string
): Promise<boolean> {
  if (!ObjectId.isValid(vendorId)) {
    return false
  }

  const _id = new ObjectId(vendorId)
  const result = await db
    .collection("user")
    .updateOne({ _id }, { $set: { plan: "premium" } })

  if (result.matchedCount === 0) {
    return false
  }

  await db
    .collection<ServiceDocument>("services")
    .updateMany(
      { vendorId, plan: { $ne: "premium" } },
      { $set: { plan: "premium" } }
    )

  return true
}

export type PremiumFulfillmentResult = "upgraded" | "already" | "invalid"

export type PremiumFulfillmentOptions = {
  /** Stripe event id, when called from the webhook. */
  eventId?: string | null
  /**
   * Signed-in vendor, when called from the success redirect. The paid session
   * must belong to this account; the webhook omits it because the signature
   * already authenticates Stripe.
   */
  expectedVendorId?: string
}

type VendorAccount = {
  name?: string | null
  email?: string | null
  role?: string | null
}

function readId(value: string | { id: string } | null | undefined) {
  if (typeof value === "string" && value.length > 0) {
    return value
  }

  return value && typeof value === "object" && "id" in value ? value.id : null
}

/**
 * Verifies a paid Premium Checkout Session against Stripe and fulfills it
 * exactly once. This is the single place that may activate Premium, shared by
 * the webhook (primary) and the success redirect (fallback).
 *
 * Validation covers:
 * - payment mode, completion status and paid status
 * - the Premium price id, amount and currency
 * - the authenticated vendor attached at session creation
 * - the vendor account still exists and still has the vendor role
 *
 * Throws on transient Stripe/MongoDB errors so the webhook can return 5xx and
 * let Stripe retry; returns "invalid" for sessions that must not be honored.
 */
export async function fulfillPremiumCheckout(
  sessionId: string,
  options: PremiumFulfillmentOptions = {}
): Promise<PremiumFulfillmentResult> {
  if (!sessionId) {
    return "invalid"
  }

  const session = await getStripe().checkout.sessions.retrieve(sessionId)
  const vendorId = session.metadata?.vendorId

  if (
    session.mode !== "payment" ||
    session.status !== "complete" ||
    session.payment_status !== "paid" ||
    session.metadata?.plan !== "premium" ||
    session.metadata?.priceId !== PREMIUM_PRICE_ID ||
    !vendorId ||
    session.client_reference_id !== vendorId ||
    !ObjectId.isValid(vendorId) ||
    (options.expectedVendorId !== undefined &&
      vendorId !== options.expectedVendorId)
  ) {
    return "invalid"
  }

  const price = await getPremiumPrice()
  const amountTotal = session.amount_total

  if (
    !price.active ||
    price.type !== "one_time" ||
    price.id !== PREMIUM_PRICE_ID ||
    amountTotal === null ||
    amountTotal !== price.unit_amount ||
    session.currency !== price.currency
  ) {
    return "invalid"
  }

  const vendor = await db
    .collection<VendorAccount>("user")
    .findOne(
      { _id: new ObjectId(vendorId) },
      { projection: { name: 1, email: 1, role: 1 } }
    )

  if (!vendor || vendor.role !== "vendor") {
    return "invalid"
  }

  const { created } = await recordPaidTransaction({
    sessionId: session.id,
    eventId: options.eventId,
    paymentIntentId: readId(session.payment_intent),
    vendorId,
    vendorName: vendor.name?.trim() || "WedPlan vendor",
    vendorEmail: vendor.email ?? "",
    amount: amountTotal,
    currency: session.currency ?? price.currency,
    description: "WedPlan Premium - one-time payment",
  })

  const upgraded = await upgradeVendorToPremium(vendorId)

  if (!upgraded) {
    return "invalid"
  }

  return created ? "upgraded" : "already"
}
