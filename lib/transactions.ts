import { MongoServerError } from "mongodb"
import type { IndexDescription } from "mongodb"

import { db } from "./db"

export const TRANSACTIONS_COLLECTION = "transactions"

export type TransactionDocument = {
  /** Checkout Session id (one-time purchases); null for renewal invoices. */
  stripeSessionId?: string | null
  /** Invoice id (subscription renewals); null for one-time purchases. */
  stripeInvoiceId?: string | null
  /** Subscription that generated a renewal invoice, when applicable. */
  stripeSubscriptionId?: string | null
  stripeEventIds: string[]
  stripePaymentIntentId: string | null
  vendorId: string
  vendorName: string
  vendorEmail: string
  plan: "premium"
  amount: number
  currency: string
  status: "paid"
  description: string
  paidAt: Date
  createdAt: Date
  updatedAt: Date
}

function transactionsCollection() {
  return db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION)
}

let indexPromise: Promise<string[]> | null = null

/**
 * The unique session id makes one-time fulfillment idempotent, and the unique
 * invoice id does the same for subscription renewals (a renewal has no
 * Checkout Session). Both indexes are partial so records that only carry the
 * other identifier are allowed. Indexes are created lazily on the first paid
 * transaction so importing this module stays cheap.
 */
async function ensureIndexesOnce(): Promise<string[]> {
  const collection = transactionsCollection()
  const wanted: IndexDescription[] = [
    {
      key: { stripeSessionId: 1 },
      name: "stripeSessionId_unique",
      unique: true,
      partialFilterExpression: { stripeSessionId: { $type: "string" } },
    },
    {
      key: { stripeInvoiceId: 1 },
      name: "stripeInvoiceId_unique",
      unique: true,
      partialFilterExpression: { stripeInvoiceId: { $type: "string" } },
    },
    { key: { vendorId: 1, createdAt: -1 }, name: "vendorId_createdAt" },
  ]

  try {
    return await collection.createIndexes(wanted)
  } catch (error) {
    // The original session index was unique over every document. It must be
    // recreated as partial so renewal records without a session id are
    // allowed; all existing records have a session id, so nothing is lost.
    if (
      error instanceof MongoServerError &&
      (error.code === 85 || error.code === 86)
    ) {
      await collection.dropIndex("stripeSessionId_unique")
      return collection.createIndexes(wanted)
    }

    throw error
  }
}

function ensureIndexes() {
  indexPromise ??= ensureIndexesOnce().catch((error) => {
    indexPromise = null
    throw error
  })

  return indexPromise
}

export type PaidTransactionInput = {
  /** Checkout Session id for one-time purchases. */
  sessionId?: string | null
  /** Invoice id for subscription renewals. */
  invoiceId?: string | null
  /** Subscription that generated the invoice, when applicable. */
  subscriptionId?: string | null
  eventId?: string | null
  paymentIntentId?: string | null
  vendorId: string
  vendorName: string
  vendorEmail: string
  amount: number
  currency: string
  description: string
}

function idempotencyFilter(input: PaidTransactionInput) {
  if (input.sessionId) {
    return { stripeSessionId: input.sessionId }
  }

  if (input.invoiceId) {
    return { stripeInvoiceId: input.invoiceId }
  }

  throw new Error("A Stripe session or invoice id is required.")
}

/**
 * Stores a verified payment exactly once. Duplicate webhook deliveries only
 * add their event id to the existing record; they never create a second
 * transaction for the same Checkout Session or invoice.
 */
export async function recordPaidTransaction(
  input: PaidTransactionInput
): Promise<{ created: boolean }> {
  await ensureIndexes()

  const now = new Date()
  const eventId = input.eventId?.trim() || null
  const filter = idempotencyFilter(input)
  const existing = await transactionsCollection().findOne(filter)

  if (existing) {
    if (eventId && !existing.stripeEventIds.includes(eventId)) {
      await transactionsCollection().updateOne(filter, {
        $addToSet: { stripeEventIds: eventId },
        $set: { updatedAt: now },
      })
    }

    return { created: false }
  }

  const document: TransactionDocument = {
    stripeSessionId: input.sessionId ?? null,
    stripeInvoiceId: input.invoiceId ?? null,
    stripeSubscriptionId: input.subscriptionId ?? null,
    stripeEventIds: eventId ? [eventId] : [],
    stripePaymentIntentId: input.paymentIntentId ?? null,
    vendorId: input.vendorId,
    vendorName: input.vendorName,
    vendorEmail: input.vendorEmail,
    plan: "premium",
    amount: input.amount,
    currency: input.currency,
    status: "paid",
    description: input.description,
    paidAt: now,
    createdAt: now,
    updatedAt: now,
  }

  try {
    await transactionsCollection().insertOne(document)
    return { created: true }
  } catch (error) {
    // A concurrent webhook/redirect can lose the insert race. The unique
    // index catches it; treat the winner's record as the transaction.
    if (!(error instanceof MongoServerError) || error.code !== 11000) {
      throw error
    }

    await transactionsCollection().updateOne(
      filter,
      eventId
        ? { $set: { updatedAt: now }, $addToSet: { stripeEventIds: eventId } }
        : { $set: { updatedAt: now } }
    )

    return { created: false }
  }
}
