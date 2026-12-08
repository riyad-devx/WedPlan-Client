import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/require-admin"
import { listTransactions } from "@/lib/transactions-server"
import type { TransactionStatus } from "@/lib/types/transaction"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const ALLOWED_STATUSES: TransactionStatus[] = ["paid"]

/**
 * Lists recorded premium payments for the admin console. Reads only — admins
 * can never create, update, or delete payment records. Admin only.
 */
export async function GET(request: Request) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { searchParams } = new URL(request.url)
  const search = searchParams.get("search")
  const status = searchParams.get("status")

  if (status && !ALLOWED_STATUSES.includes(status as TransactionStatus)) {
    return NextResponse.json(
      { error: "Invalid transaction status." },
      { status: 400 }
    )
  }

  const transactions = await listTransactions({
    search: search ?? undefined,
    status: status ?? undefined,
  })

  return NextResponse.json({
    transactions,
    totalTransactions: transactions.length,
  })
}
