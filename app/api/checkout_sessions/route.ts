import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { db } from "@/lib/db"
import { normalizeVendorPlan } from "@/lib/plans"
import { requireVendor } from "@/lib/require-vendor"
import { getStripe, PREMIUM_PRICE_ID } from "@/lib/stripe"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Stripe subscription states that still represent a usable subscription. */
const ACTIVE_SUBSCRIPTION_STATUSES = new Set([
  "active",
  "trialing",
  "past_due",
  "incomplete",
])

type VendorAccount = {
  plan?: string | null
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  subscriptionStatus?: string | null
}

/**
 * A vendor may hold only one Premium subscription at a time. Legacy one-time
 * Premium accounts are also blocked until their plan is migrated.
 */
function hasActiveSubscription(vendor: VendorAccount | null) {
  if (!vendor) {
    return false
  }

  if (normalizeVendorPlan(vendor.plan) === "premium") {
    return true
  }

  return Boolean(
    vendor.stripeSubscriptionId &&
    ACTIVE_SUBSCRIPTION_STATUSES.has(vendor.subscriptionStatus ?? "")
  )
}

export async function POST(request: Request) {
  // 1. Check vendor authentication
  const auth = await requireVendor()

  if (auth.error) return auth.error

  // 2. Get app URL
  const origin = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    new URL(request.url).origin
  ).replace(/\/+$/, "")

  const subscriptionUrl = `${origin}/dashboard/vendor/subscription`

  try {
    // 3. Find vendor in MongoDB
    const vendor = ObjectId.isValid(auth.vendorId)
      ? await db.collection("user").findOne<VendorAccount>(
          { _id: new ObjectId(auth.vendorId) },
          {
            projection: {
              plan: 1,
              stripeCustomerId: 1,
              stripeSubscriptionId: 1,
              subscriptionStatus: 1,
            },
          }
        )
      : null

    if (!vendor) {
      return NextResponse.redirect(`${subscriptionUrl}?checkout=error`, 303)
    }

    // 4. Prevent duplicate active subscriptions
    if (hasActiveSubscription(vendor)) {
      return NextResponse.redirect(`${subscriptionUrl}?checkout=already`, 303)
    }

    if (!PREMIUM_PRICE_ID) {
      console.error(
        "STRIPE_PREMIUM_PRICE_ID is not configured; premium checkout is unavailable."
      )
      return NextResponse.redirect(`${subscriptionUrl}?checkout=error`, 303)
    }

    const stripe = getStripe()

    // 5. Reuse the vendor's Stripe customer, or create one for this account.
    // The customer id is the only user field written here; plan and
    // subscription state stay untouched until the webhook confirms payment.
    let customerId =
      typeof vendor.stripeCustomerId === "string" &&
      vendor.stripeCustomerId.trim()
        ? vendor.stripeCustomerId.trim()
        : null

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: auth.vendorEmail,
        metadata: { vendorId: auth.vendorId },
      })

      customerId = customer.id

      await db
        .collection("user")
        .updateOne(
          { _id: new ObjectId(auth.vendorId) },
          { $set: { stripeCustomerId: customerId } }
        )
    }

    // 6. Create the monthly subscription Checkout Session. The vendor id comes
    // from the verified session, never from the request body.
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: PREMIUM_PRICE_ID, quantity: 1 }],
      customer: customerId,
      adaptive_pricing: { enabled: false },
      client_reference_id: auth.vendorId,

      metadata: {
        vendorId: auth.vendorId,
        plan: "premium",
        priceId: PREMIUM_PRICE_ID,
      },

      // Copied onto the Subscription so later webhook events can be traced
      // back to the vendor without trusting the client.
      subscription_data: {
        metadata: {
          vendorId: auth.vendorId,
          plan: "premium",
        },
      },

      success_url: `${origin}/dashboard/vendor/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${subscriptionUrl}?checkout=cancelled`,
    })

    // 7. Check Checkout URL
    if (!session.url) {
      return NextResponse.redirect(`${subscriptionUrl}?checkout=error`, 303)
    }

    // 8. Redirect to Stripe Payment
    return NextResponse.redirect(session.url, 303)
  } catch (error) {
    // 9. Handle payment errors
    console.error("Stripe Checkout Error:", error)

    return NextResponse.redirect(`${subscriptionUrl}?checkout=error`, 303)
  }
}
