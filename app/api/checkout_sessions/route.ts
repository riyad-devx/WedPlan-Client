
import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"

import { db } from "@/lib/db"
import { normalizeVendorPlan } from "@/lib/plans"
import { requireVendor } from "@/lib/require-vendor"
import { getStripe, PREMIUM_PRICE_ID } from "@/lib/stripe"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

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
      ? await db.collection("user").findOne({
          _id: new ObjectId(auth.vendorId),
        }, {
          projection: { plan: 1 },
        })
      : null

    // 4. Prevent duplicate Premium purchase
    if (normalizeVendorPlan(vendor?.plan) === "premium") {
      return NextResponse.redirect(
        `${subscriptionUrl}?checkout=already`,
        303
      )
    }

    // 5. Create Stripe Checkout Session
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: PREMIUM_PRICE_ID, quantity: 1 }],
      adaptive_pricing: { enabled: false },
      customer_email: auth.vendorEmail,
      client_reference_id: auth.vendorId,

      metadata: {
        vendorId: auth.vendorId,
        plan: "premium",
        priceId: PREMIUM_PRICE_ID,
      },

      success_url: `${origin}/dashboard/vendor/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${subscriptionUrl}?checkout=cancelled`,
    })

    // 6. Check Checkout URL
    if (!session.url) {
      return NextResponse.redirect(
        `${subscriptionUrl}?checkout=error`,
        303
      )
    }

    // 7. Redirect to Stripe Payment
    return NextResponse.redirect(session.url, 303)

  } catch (error) {
    // 8. Handle payment errors
    console.error("Stripe Checkout Error:", error)

    return NextResponse.redirect(
      `${subscriptionUrl}?checkout=error`,
      303
    )
  }
}
