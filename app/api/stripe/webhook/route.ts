import { NextResponse } from "next/server"
import type Stripe from "stripe"

import { getStripe, getStripeWebhookSecret } from "@/lib/stripe"
import {
  recordSubscriptionInvoice,
  subscriptionIdFromInvoice,
  syncSubscription,
} from "@/lib/subscription-sync"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SUBSCRIPTION_EVENTS = new Set([
  "checkout.session.completed",
  "invoice.paid",
  "invoice.payment_failed",
  "customer.subscription.updated",
  "customer.subscription.deleted",
])

/**
 * Resolves the subscription an event refers to. The payload is only used to
 * find the id; the actual state is always re-fetched from Stripe afterwards.
 */
function subscriptionIdFor(event: Stripe.Event): string | null {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session

      if (session.mode !== "subscription" || !session.subscription) {
        return null
      }

      return typeof session.subscription === "string"
        ? session.subscription
        : session.subscription.id
    }

    case "invoice.paid":
    case "invoice.payment_failed":
      return subscriptionIdFromInvoice(event.data.object as Stripe.Invoice)

    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return (event.data.object as Stripe.Subscription).id

    default:
      return null
  }
}

/**
 * Stripe webhook endpoint. Events are authenticated with the endpoint signing
 * secret before anything is read, and subscription state is re-fetched from the
 * Stripe API before it is stored, so a forged or replayed request cannot
 * unlock Premium.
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
    // Raw body: required for signature verification.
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

  if (!SUBSCRIPTION_EVENTS.has(event.type)) {
    return NextResponse.json({ received: true })
  }

  const subscriptionId = subscriptionIdFor(event)

  if (!subscriptionId) {
    return NextResponse.json({ received: true })
  }

  try {
    const result = await syncSubscription(subscriptionId)

    if (result.status !== "synced") {
      console.warn(
        `Ignoring subscription ${subscriptionId} (event ${event.id}): ${result.status}.`
      )
    }

    // Renewal payments are only recorded after the subscription was verified
    // and synced; the invoice id makes repeated events idempotent.
    if (
      event.type === "invoice.paid" &&
      result.status === "synced" &&
      result.vendorId
    ) {
      await recordSubscriptionInvoice(
        event.data.object as Stripe.Invoice,
        result.vendorId,
        event.id
      )
    }

    return NextResponse.json({ received: true, result: result.status })
  } catch (error) {
    // 500 lets Stripe retry; sync is idempotent so retries are safe.
    console.error(`Stripe webhook ${event.id} could not be processed:`, error)

    return NextResponse.json(
      { error: "Could not process the Stripe event." },
      { status: 500 }
    )
  }
}
