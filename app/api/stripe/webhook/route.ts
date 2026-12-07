import { NextResponse } from "next/server"
import type Stripe from "stripe"

import { getStripe, getStripeWebhookSecret } from "@/lib/stripe"
import { fulfillPremiumCheckout } from "@/lib/vendor-subscription-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const PREMIUM_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
])

/**
 * Stripe webhook endpoint. Events are authenticated with the endpoint signing
 * secret before anything is read, and fulfillment re-verifies the session with
 * the Stripe API, so a forged or replayed request cannot unlock Premium.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature." },
      { status: 400 }
    )
  }

  const webhookSecret = getStripeWebhookSecret()

  if (!webhookSecret) {
    console.error(
      "Stripe webhook received but STRIPE_WEBHOOK_SECRET is not configured."
    )
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 500 }
    )
  }

  let event: Stripe.Event

  try {
    const payload = await request.text()
    event = getStripe().webhooks.constructEvent(
      payload,
      signature,
      webhookSecret
    )
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error)
    return NextResponse.json(
      { error: "Invalid Stripe signature." },
      { status: 400 }
    )
  }

  if (!PREMIUM_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session

  try {
    const result = await fulfillPremiumCheckout(session.id, {
      eventId: event.id,
    })

    if (result === "invalid") {
      console.warn(
        `Ignoring unverified premium checkout session ${session.id} (event ${event.id}).`
      )
    }

    return NextResponse.json({ received: true, result })
  } catch (error) {
    console.error(`Stripe webhook ${event.id} could not be processed:`, error)
    return NextResponse.json(
      { error: "Could not process the Stripe event." },
      { status: 500 }
    )
  }
}
