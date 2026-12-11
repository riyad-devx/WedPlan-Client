"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react"

import { apiUrl } from "@/lib/config/api"
import type { BookingListResponse, CustomerBooking } from "@/lib/types/booking"
import { cn } from "@/lib/utils"

import { BookingStatusBadge } from "./booking-status-badge"

type LoadState = "loading" | "error" | "success"

const summaryCards = [
  {
    key: "total",
    label: "Total Booking Requests",
    icon: CalendarDays,
    href: "/dashboard/customer/bookings",
    tone: "border-rose-200/80 bg-rose-100/80 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
  },
  {
    key: "pending",
    label: "Pending Bookings",
    icon: Clock,
    href: "/dashboard/customer/bookings",
    tone: "border-amber-200/80 bg-amber-100/80 text-amber-700 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    key: "accepted",
    label: "Accepted Bookings",
    icon: CheckCircle2,
    href: "/dashboard/customer/bookings",
    tone: "border-emerald-200/80 bg-emerald-100/80 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  {
    key: "rejected",
    label: "Rejected Bookings",
    icon: XCircle,
    href: "/dashboard/customer/bookings",
    tone: "border-red-200/80 bg-red-100/80 text-red-600 dark:border-red-400/25 dark:bg-red-500/15 dark:text-red-300",
  },
] as const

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

function SummaryCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="size-10 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="mt-5 h-8 w-12 animate-pulse rounded bg-muted" />
    </div>
  )
}

function RecentRowSkeleton() {
  return (
    <div className="h-[68px] animate-pulse rounded-xl border border-border/60 bg-muted/50" />
  )
}

export function CustomerOverview() {
  const [bookings, setBookings] = React.useState<CustomerBooking[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

  const fetchBookings = React.useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(apiUrl("/api/customer/bookings"), {
      cache: "no-store",
      signal,
    })

    if (!response.ok) {
      throw new Error("Failed to load bookings")
    }

    const payload = (await response.json()) as BookingListResponse
    return payload.bookings ?? []
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()

    fetchBookings(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) {
          return
        }

        setBookings(items)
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
  }, [fetchBookings])

  // Keep the counts fresh if a booking is cancelled or a vendor updates its
  // status while the dashboard stays open in another tab.
  React.useEffect(() => {
    let active = true

    function refreshOnFocus() {
      fetchBookings()
        .then((items) => {
          if (!active) {
            return
          }

          setBookings(items)
          setState("success")
        })
        .catch(() => {
          // Keep the last known counts; the next visit will retry.
        })
    }

    window.addEventListener("focus", refreshOnFocus)

    return () => {
      active = false
      window.removeEventListener("focus", refreshOnFocus)
    }
  }, [fetchBookings])

  const counts = React.useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((booking) => booking.status === "pending")
        .length,
      accepted: bookings.filter((booking) => booking.status === "accepted")
        .length,
      rejected: bookings.filter((booking) => booking.status === "rejected")
        .length,
    }),
    [bookings]
  )

  const recentBookings = bookings.slice(0, 3)

  async function retryLoad() {
    setState("loading")

    try {
      setBookings(await fetchBookings())
      setState("success")
    } catch {
      setState("error")
    }
  }

  return (
    <section>
      <header>
        <h1 className="font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
          Customer Overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Track your wedding service inquiries and confirmed vendors at a
          glance.
        </p>
        <div className="mt-5 h-px w-full bg-border/70" />
      </header>

      {state === "loading" ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCardSkeleton key={card.key} />
            ))}
          </div>
          <div className="mt-6 rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
            <div className="h-6 w-56 animate-pulse rounded bg-muted" />
            <div className="mt-5 space-y-3">
              <RecentRowSkeleton />
              <RecentRowSkeleton />
              <RecentRowSkeleton />
            </div>
          </div>
        </>
      ) : null}

      {state === "error" ? (
        <div className="mt-6 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load your overview
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching your booking activity. Please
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

      {state === "success" ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => {
              const Icon = card.icon

              return (
                <Link
                  key={card.key}
                  href={card.href}
                  className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-44px_rgba(42,38,34,0.45)] transition-colors duration-200 outline-none hover:border-gold/40 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:shadow-[0_20px_60px_-44px_rgba(0,0,0,0.9)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="max-w-[10rem] text-sm leading-snug font-medium text-muted-foreground">
                      {card.label}
                    </p>
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl border",
                        card.tone
                      )}
                    >
                      <Icon className="size-[1.15rem]" />
                    </span>
                  </div>
                  <p className="mt-4 font-numeric text-[2rem] leading-none font-semibold text-foreground tabular-nums">
                    {counts[card.key]}
                  </p>
                </Link>
              )
            })}
          </div>

          <section className="mt-6 rounded-3xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] sm:p-6 dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl leading-tight font-semibold tracking-tight text-foreground sm:text-2xl">
                Recent Booking Requests
              </h2>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/dashboard/customer/bookings"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background/70 px-4 text-[0.64rem] font-semibold tracking-[0.14em] text-foreground transition-colors duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Manage All
                </Link>
                <Link
                  href="/services"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#722F37] px-4 text-[0.64rem] font-semibold tracking-[0.14em] text-[#F7EFE2] transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Search className="size-4" />
                  Browse Services
                </Link>
              </div>
            </div>

            {recentBookings.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-border bg-background/40 px-5 py-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  No booking requests yet
                </p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                  When you request a booking from a vendor, it will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {recentBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 px-4 py-3.5 transition-colors duration-200 hover:border-gold/40"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold break-words text-foreground">
                        {booking.serviceTitle}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Event Date: {formatDate(booking.eventDate)}
                        <span aria-hidden className="mx-1.5 text-border">
                          •
                        </span>
                        {booking.eventLocation}
                      </p>
                    </div>
                    <BookingStatusBadge
                      status={booking.status}
                      className="shrink-0"
                    />
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </section>
  )
}
