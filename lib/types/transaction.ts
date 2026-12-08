export const TRANSACTION_STATUSES = ["paid"] as const

export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number]
export type TransactionPlan = "premium"

/** Safe transaction shape returned to the admin console. Never exposes secrets. */
export type Transaction = {
  id: string
  stripeSessionId: string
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
