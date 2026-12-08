import type { Metadata } from "next"

import { AdminTransactions } from "@/components/dashboard/admin-transactions"

export const metadata: Metadata = {
  title: "Transactions | WedPlan",
}

export default function ManageTransactionsPage() {
  return <AdminTransactions />
}
