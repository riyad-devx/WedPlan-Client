import { MongoServerError } from "mongodb"

import { db } from "./db"

export const TRANSACTIONS_COLLECTION = "transactions"

export type TransactionDocument = {
  stripeSessionId: string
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
 * The unique session id is what makes webhook + success-page fulfillment
 * idempotent. Indexes are created lazily on the first paid transaction so
 * importing this module stays cheap.
 */
function ensureIndexes() {
  indexPromise ??= transactionsCollection()
    .createIndexes([
      {
        key: { stripeSessionId: 1 },
        name: "stripeSessionId_unique",
        unique: true,
      },
      { key: { vendorId: 1, createdAt: -1 }, name: "vendorId_createdAt" },
    ])
    .catch((error) => {
      indexPromise = null
      throw error
    })

  return indexPromise
}

export type PaidTransactionInput = {
  sessionId: string
  eventId?: string | null
  paymentIntentId?: string | null
  vendorId: string
  vendorName: string
  vendorEmail: string
  amount: number
  currency: string
  description: string
}

/**
 * Stores a verified payment exactly once. Duplicate webhook deliveries only
 * add their event id to the existing record; they never create a second
 * transaction for the same Checkout Session.
 */
export async function recordPaidTransaction(
  input: PaidTransactionInput
): Promise<{ created: boolean }> {
  await ensureIndexes()

  const now = new Date()
  const eventId = input.eventId?.trim() || null
  const existing = await transactionsCollection().findOne({
    stripeSessionId: input.sessionId,
  })

  if (existing) {
    if (eventId && !existing.stripeEventIds.includes(eventId)) {
      await transactionsCollection().updateOne(
        { stripeSessionId: input.sessionId },
        { $addToSet: { stripeEventIds: eventId }, $set: { updatedAt: now } }
      )
    }

    return { created: false }
  }

  const document: TransactionDocument = {
    stripeSessionId: input.sessionId,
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
      { stripeSessionId: input.sessionId },
      eventId
        ? { $set: { updatedAt: now }, $addToSet: { stripeEventIds: eventId } }
        : { $set: { updatedAt: now } }
    )

    return { created: false }
  }
}
