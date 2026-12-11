import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { db } from "@/lib/db"
import { requireVendor } from "@/lib/require-vendor"
import { getStripe } from "@/lib/stripe"
import { syncSubscription } from "@/lib/subscription-sync"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** States in which a vendor is allowed to schedule a cancellation. */
const CANCELLABLE_STATUSES = new Set(["active", "trialing", "past_due"])

type VendorSubscription = {
  stripeSubscriptionId?: string | null
  subscriptionStatus?: string | null
  subscriptionCancelAtPeriodEnd?: boolean | null
}

/**
 * Schedules the authenticated vendor's Premium subscription to cancel at the
 * end of the paid period. The subscription id is read from the vendor's own
 * database record, never from the request, so one vendor can never cancel
 * another vendor's subscription.
 */
export async function POST() {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  if (!ObjectId.isValid(auth.vendorId)) {
    return NextResponse.json(
      { error: "This vendor account is invalid." },
      { status: 400 }
    )
  }

  const vendor = await db
    .collection("user")
    .findOne<VendorSubscription>(
      { _id: new ObjectId(auth.vendorId) },
      {
        projection: {
          stripeSubscriptionId: 1,
          subscriptionStatus: 1,
          subscriptionCancelAtPeriodEnd: 1,
        },
      }
    )

  const subscriptionId =
    typeof vendor?.stripeSubscriptionId === "string"
      ? vendor.stripeSubscriptionId.trim()
      : ""

  if (!subscriptionId) {
    return NextResponse.json(
      { error: "You do not have an active subscription to cancel." },
      { status: 409 }
    )
  }

  if (!CANCELLABLE_STATUSES.has(vendor?.subscriptionStatus ?? "")) {
    return NextResponse.json(
      { error: "This subscription is no longer active." },
      { status: 409 }
    )
  }

  if (vendor?.subscriptionCancelAtPeriodEnd === true) {
    return NextResponse.json(
      {
        error:
          "Cancellation is already scheduled. Premium stays active until the end of the paid period.",
      },
      { status: 409 }
    )
  }

  try {
    const subscription = await getStripe().subscriptions.retrieve(
      subscriptionId
    )

    // Defence in depth: the Stripe subscription must belong to this vendor.
    if (subscription.metadata?.vendorId !== auth.vendorId) {
      return NextResponse.json(
        { error: "This subscription does not belong to your account." },
        { status: 403 }
      )
    }

    if (subscription.cancel_at_period_end) {
      // Stripe already has it (e.g. set from the Dashboard); just sync.
      await syncSubscription(subscriptionId)

      return NextResponse.json({
        ok: true,
        alreadyScheduled: true,
      })
    }

    const updated = await getStripe().subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    })

    // Store the verified state (status, period end, cancellation flag).
    await syncSubscription(subscriptionId)

    return NextResponse.json({
      ok: true,
      cancelAtPeriodEnd: updated.cancel_at_period_end,
    })
  } catch (error) {
    console.error("Stripe subscription cancellation failed:", error)

    return NextResponse.json(
      {
        error:
          "We could not cancel your subscription right now. Please try again.",
      },
      { status: 502 }
    )
  }
}
