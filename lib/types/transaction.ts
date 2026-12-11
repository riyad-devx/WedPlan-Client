export const TRANSACTION_STATUSES = ["paid"] as const

export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]
export type TransactionPlan = "premium"

/** Safe transaction shape returned to the admin console. Never exposes secrets. */
export type Transaction = {
  id: string
  /** Checkout Session id (one-time purchases); null for renewal invoices. */
  stripeSessionId: string | null
  /** Invoice id (subscription renewals); null for one-time purchases. */
  stripeInvoiceId: string | null
  /** Subscription that generated a renewal invoice, when applicable. */
  stripeSubscriptionId: string | null
  stripePaymentIntentId: string | null
  vendorId: string
  vendorName: string
  vendorEmail: string
  plan: TransactionPlan
  amount: number
  currency: string
  status: TransactionStatus
  description: string
  paidAt: string
  createdAt: string
  updatedAt: string
}

export type TransactionListResponse = {
  transactions: Transaction[]
  totalTransactions: number
}
