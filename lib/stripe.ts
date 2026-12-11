import "server-only"

import Stripe from "stripe"

/**
 * Price ID of the monthly Premium subscription (see the Stripe dashboard).
 * There is no fallback: if the variable is missing, premium checkout fails
 * loudly instead of silently charging a different price.
 */
export const PREMIUM_PRICE_ID = process.env.STRIPE_PREMIUM_PRICE_ID?.trim() ?? ""

let client: Stripe | null = null

/**
 * Lazily creates the Stripe client so a missing key only breaks the checkout
 * flow instead of every module that imports this file.
 */
export function getStripe(): Stripe {
  const secret = process.env.STRIPE_SECRET_KEY

  if (!secret) {
    throw new Error("STRIPE_SECRET_KEY is not configured.")
  }

  client ??= new Stripe(secret)

  return client
}

/**
 * Signing secret of the Stripe webhook endpoint. Returns null when the
 * environment variable is missing so callers can fail loudly instead of
 * verifying events with an empty secret.
 */
export function getStripeWebhookSecret(): string | null {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() || null
}

let premiumPrice: Promise<Stripe.Price> | null = null

/**
 * Reads the configured Premium price so fulfillment can compare the paid
 * amount, currency and price type against what the account actually sells.
 * Cached for the process lifetime, reset if the lookup fails.
 */
export async function getPremiumPrice(): Promise<Stripe.Price> {
  if (!premiumPrice) {
    premiumPrice = getStripe()
      .prices.retrieve(PREMIUM_PRICE_ID)
      .catch((error) => {
        premiumPrice = null
        throw error
      })
  }

  return premiumPrice
}
