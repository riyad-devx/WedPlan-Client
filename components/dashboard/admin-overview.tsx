"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  Clock3,
  RefreshCw,
  ReceiptText,
  Store,
  UserRound,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { AdminPageHeader } from "@/components/dashboard/admin-page-header"
import { apiUrl } from "@/lib/config/api"
import type {
  AdminOverviewResponse,
  AdminOverviewStats,
} from "@/lib/types/admin-overview"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"

type StatDefinition = {
  key: keyof AdminOverviewStats
  label: string
  description: string
  icon: LucideIcon
  tone: string
  href: string
}

const STAT_DEFINITIONS: StatDefinition[] = [
  {
    key: "totalUsers",
    label: "Total Registered Users",
    description: "Every account on WedPlan",
    icon: Users,
    tone: "border-gold/35 bg-gold/10 text-gold-strong",
    href: "/dashboard/admin/users",
  },
  {
    key: "totalVendors",
    label: "Total Vendors",
    description: "Vendors offering services",
    icon: Store,
    tone: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    href: "/dashboard/admin/users",
  },
  {
    key: "totalCustomers",
    label: "Total Customers",
    description: "Couples planning their day",
    icon: UserRound,
    tone: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
    href: "/dashboard/admin/users",
  },
  {
    key: "totalServices",
    label: "Total Services",
    description: "All vendor submissions",
    icon: Wrench,
    tone: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    href: "/dashboard/admin/services",
  },
  {
    key: "pendingServices",
    label: "Pending Services",
    description: "Awaiting admin review",
    icon: Clock3,
    tone: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    href: "/dashboard/admin/services?status=pending",
  },
  {
    key: "totalTransactions",
    label: "Total Transactions",
    description: "Recorded Premium payments",
    icon: ReceiptText,
    tone: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    href: "/dashboard/admin/transactions",
  },
]

const countFormatter = new Intl.NumberFormat("en-US")

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
})

function formatUpdatedAt(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return "Live database counts"
  }

  return `Updated ${timeFormatter.format(date)}`
}

function StatCard({
  definition,
  value,
}: {
  definition: StatDefinition
  value: number
}) {
  const Icon = definition.icon

  return (
    <Link
      href={definition.href}
      className="group block cursor-pointer rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_26px_60px_-38px_rgba(42,38,34,0.55)] focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)] dark:hover:shadow-[0_26px_70px_-36px_rgba(0,0,0,0.95)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.6rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            {definition.label}
          </p>
          <p className="mt-3 font-numeric text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-[2.1rem]">
            {countFormatter.format(value)}
          </p>
        </div>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl border transition-transform duration-200 group-hover:scale-105",
            definition.tone
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {definition.description}
      </p>
    </Link>
  )
}

function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
          <div className="h-8 w-20 animate-pulse rounded bg-muted" />
        </div>
        <div className="size-11 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="mt-3 h-3 w-2/5 animate-pulse rounded bg-muted" />
    </div>
  )
}

export function AdminOverview() {
  const [stats, setStats] = React.useState<AdminOverviewStats | null>(null)
  const [generatedAt, setGeneratedAt] = React.useState<string | null>(null)
  const [state, setState] = React.useState<LoadState>("loading")

  const loadStats = React.useCallback(
    async (signal?: AbortSignal): Promise<AdminOverviewResponse> => {
      const response = await fetch(apiUrl("/api/admin/overview"), {
        cache: "no-store",
        signal,
      })

      if (!response.ok) {
        throw new Error("Failed to load admin overview statistics")
      }

      const payload = (await response
        .json()
        .catch(() => null)) as AdminOverviewResponse | null

      if (!payload?.stats) {
        throw new Error("Invalid admin overview response")
      }

      return payload
    },
    []
  )

  React.useEffect(() => {
    const controller = new AbortController()

    loadStats(controller.signal)
      .then((payload) => {
        if (controller.signal.aborted) {
          return
        }

        setStats(payload.stats)
        setGeneratedAt(payload.generatedAt)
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
  }, [loadStats])

  async function retryLoad() {
    setState("loading")

    try {
      const payload = await loadStats()
      setStats(payload.stats)
      setGeneratedAt(payload.generatedAt)
      setState("success")
    } catch {
      setState("error")
    }
  }

  return (
    <section>
      <AdminPageHeader
        title="Overview"
        description="A live snapshot of WedPlan accounts, vendor services, and Premium payments."
        meta={
          state === "success" && generatedAt
            ? formatUpdatedAt(generatedAt)
            : state === "loading"
              ? "Loading live counts"
              : undefined
        }
        actions={
          <button
            type="button"
            onClick={() => void retryLoad()}
            disabled={state === "loading"}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-5 text-[0.64rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={cn("size-4", state === "loading" && "animate-spin")}
            />
            Refresh
          </button>
        }
      />

      {state === "loading" ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {STAT_DEFINITIONS.map((definition) => (
            <StatCardSkeleton key={definition.key} />
          ))}
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-6 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load the overview
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching the latest statistics. Please
            try again.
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

      {state === "success" && stats ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {STAT_DEFINITIONS.map((definition) => (
            <StatCard
              key={definition.key}
              definition={definition}
              value={stats[definition.key]}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
