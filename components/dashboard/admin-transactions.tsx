"use client"

import * as React from "react"
import {
  AlertTriangle,
  CalendarDays,
  Crown,
  Inbox,
  Mail,
  RefreshCw,
  Search,
} from "lucide-react"

import { AdminPageHeader } from "@/components/dashboard/admin-page-header"
import { apiUrl } from "@/lib/config/api"
import type {
  Transaction,
  TransactionListResponse,
  TransactionStatus,
} from "@/lib/types/transaction"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"
type StatusFilter = "all" | TransactionStatus

const STATUS_LABELS: Record<TransactionStatus, string> = {
  paid: "Paid",
}

const STATUS_STYLES: Record<TransactionStatus, string> = {
  paid: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
}

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
]

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "—"
  }

  return dateFormatter.format(date)
}

function formatAmount(amount: number, currency: string) {
  return `$${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`
}

function StatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        STATUS_STYLES[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
  return (
    <article
      key={transaction.id}
      className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] transition-colors duration-200 hover:border-gold/40 sm:p-5 dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-heading text-lg leading-tight font-semibold tracking-tight text-foreground sm:text-xl">
              {transaction.vendorName || "Unknown vendor"}
            </h2>
            <StatusBadge status={transaction.status} />
          </div>

          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Mail className="size-3 shrink-0" />
            <span className="truncate">
              {transaction.vendorEmail || "No email shared"}
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
              <Crown className="size-3" />
              Premium
            </span>
            {transaction.stripeInvoiceId ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                <RefreshCw className="size-3" />
                Renewal
              </span>
            ) : null}
            <span className="text-xs text-muted-foreground">
              {transaction.description}
            </span>
          </div>

          <p className="text-xs text-muted-foreground">
            Vendor ID: {transaction.vendorId}
          </p>

          {transaction.stripeInvoiceId ? (
            <p className="text-xs text-muted-foreground">
              Invoice: {transaction.stripeInvoiceId}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col lg:items-start">
          <div className="rounded-xl border border-border/70 bg-background/60 px-3 py-2.5">
            <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Amount
            </p>
            <p className="mt-1 font-numeric text-lg font-semibold text-foreground tabular-nums">
              {formatAmount(transaction.amount, transaction.currency)}
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-background/60 px-3 py-2.5">
            <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Paid
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
              <CalendarDays className="size-3.5 text-muted-foreground" />
              {formatDate(transaction.paidAt)}
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}

function TransactionCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
        </div>
        <div className="h-20 w-full animate-pulse rounded-xl bg-muted lg:w-40" />
      </div>
    </div>
  )
}

export function AdminTransactions() {
  const [transactions, setTransactions] = React.useState<Transaction[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all")

  const loadTransactions = React.useCallback(
    async (signal?: AbortSignal): Promise<Transaction[]> => {
      const params = new URLSearchParams()
      const trimmed = debouncedSearch.trim()

      if (trimmed) {
        params.set("search", trimmed)
      }

      if (statusFilter !== "all") {
        params.set("status", statusFilter)
      }

      const query = params.toString()
      const response = await fetch(
        apiUrl(`/api/admin/transactions${query ? `?${query}` : ""}`),
        {
          cache: "no-store",
          signal,
        }
      )

      if (!response.ok) {
        throw new Error("Failed to load transactions")
      }

      const payload = (await response
        .json()
        .catch(() => null)) as TransactionListResponse | null

      return payload?.transactions ?? []
    },
    [debouncedSearch, statusFilter]
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => {
      clearTimeout(timer)
    }
  }, [search])

  React.useEffect(() => {
    const controller = new AbortController()

    loadTransactions(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) {
          return
        }

        setTransactions(items)
        setState("success")
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return
        }

        setState("error")
      })

    return () => {
      controller.abort()
    }
  }, [loadTransactions])

  async function retryLoad() {
    setState("loading")

    try {
      setTransactions(await loadTransactions())
      setState("success")
    } catch {
      setState("error")
    }
  }

  return (
    <section>
      <AdminPageHeader
        title="Manage Transactions"
        description="Review one-time Premium payments and subscription transactions."
        meta={
          state === "success"
            ? `${transactions.length} ${
                transactions.length === 1 ? "transaction" : "transactions"
              }`
            : undefined
        }
      />

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by vendor name or email"
            className="h-11 w-full rounded-xl border border-border bg-background/70 pr-4 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => {
            const active = statusFilter === item.value

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[0.6rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-gold/50 bg-gold/10 text-gold-strong"
                    : "border-border bg-background/60 text-muted-foreground hover:border-gold/40 hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {state === "loading" ? (
        <div className="mt-6 space-y-4">
          <TransactionCardSkeleton />
          <TransactionCardSkeleton />
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-6 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load transactions
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching the transaction list. Please try
            again.
          </p>
          <button
            type="button"
            onClick={() => void retryLoad()}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-6 text-[0.64rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <RefreshCw className="size-4" />
            Try again
          </button>
        </div>
      ) : null}

      {state === "success" && transactions.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
            <Inbox className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            No transactions found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try a different search term or status filter to find the payment you
            are looking for.
          </p>
        </div>
      ) : null}

      {state === "success" && transactions.length > 0 ? (
        <div className="mt-6 space-y-4">
          {transactions.map((transaction) => (
            <TransactionCard key={transaction.id} transaction={transaction} />
          ))}
        </div>
      ) : null}
    </section>
  )
}
