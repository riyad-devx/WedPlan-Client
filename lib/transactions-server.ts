import { db } from "./db"
import {
  TRANSACTIONS_COLLECTION,
  type TransactionDocument,
} from "./transactions"
import type { Transaction } from "./types/transaction"

export type TransactionListInput = {
  search?: string
  status?: string
}

/**
 * Reads recorded premium payments for the admin console. Every field the
 * admin console renders is selected here, so credentials or Stripe secrets are
 * never projected back to the client.
 */
export async function listTransactions(
  input: TransactionListInput = {}
): Promise<Transaction[]> {
  const filter: Record<string, unknown> = {}

  const status = input.status?.trim()

  if (status) {
    filter.status = status
  }

  const search = input.search?.trim()

  if (search) {
    const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

    filter.$or = [
      { vendorName: { $regex: safeSearch, $options: "i" } },
      { vendorEmail: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ]
  }

  const documents = await db
    .collection<TransactionDocument>(TRANSACTIONS_COLLECTION)
    .find(filter)
    .sort({ paidAt: -1 })
    .toArray()

  return documents.map((transaction) => ({
    id: transaction._id.toString(),
    stripeSessionId: transaction.stripeSessionId ?? null,
    stripeInvoiceId: transaction.stripeInvoiceId ?? null,
    stripeSubscriptionId: transaction.stripeSubscriptionId ?? null,
    stripePaymentIntentId: transaction.stripePaymentIntentId ?? null,
    vendorId: transaction.vendorId,
    vendorName: transaction.vendorName,
    vendorEmail: transaction.vendorEmail,
    plan: transaction.plan,
    amount: transaction.amount,
    currency: transaction.currency,
    status: transaction.status,
    description: transaction.description,
    paidAt: transaction.paidAt.toISOString(),
    createdAt: transaction.createdAt.toISOString(),
    updatedAt: transaction.updatedAt.toISOString(),
  }))
}
