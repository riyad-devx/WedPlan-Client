"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  BadgeCheck,
  CalendarCheck2,
  CalendarDays,
  Clock,
  Crown,
  ImageOff,
  Inbox,
  LayoutGrid,
  Plus,
  RefreshCw,
  Store,
} from "lucide-react"

import { BookingStatusBadge } from "@/components/dashboard/booking-status-badge"
import { apiUrl } from "@/lib/config/api"
import { FREE_SERVICE_LIMIT } from "@/lib/plans"
import type { ServiceStatus } from "@/lib/services"
import type { VendorBooking } from "@/lib/types/booking"
import type { Service } from "@/lib/types/service"
import type { VendorOverview } from "@/lib/types/vendor-overview"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"

const summaryCards = [
  {
    key: "totalServices",
    label: "Total Services",
    subtext: "All services you created",
    icon: Store,
    tone: "border-rose-200/80 bg-rose-100/80 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
  },
  {
    key: "activeServices",
    label: "Active Services",
    subtext: "Pending or approved",
    icon: BadgeCheck,
    tone: "border-gold/35 bg-gold/10 text-gold-strong",
  },
  {
    key: "pendingBookingRequests",
    label: "Pending Booking Requests",
    subtext: "Awaiting your response",
    icon: Clock,
    tone: "border-amber-200/80 bg-amber-100/80 text-amber-700 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    key: "acceptedBookings",
    label: "Accepted Bookings",
    subtext: "Confirmed booking requests",
    icon: CalendarCheck2,
    tone: "border-emerald-200/80 bg-emerald-100/80 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
] as const satisfies ReadonlyArray<{
  key: keyof Omit<VendorOverview, "plan" | "recentBookings" | "recentServices">
  label: string
  subtext: string
  icon: React.ComponentType<{ className?: string }>
  tone: string
}>

const quickActions = [
  {
    href: "/dashboard/vendor/add-service",
    label: "Add Service",
    description: "Publish a new listing",
    icon: Plus,
    tone: "border-rose-200/80 bg-rose-100/80 text-rose-700 dark:border-rose-400/25 dark:bg-rose-500/15 dark:text-rose-300",
  },
  {
    href: "/dashboard/vendor/booking-requests",
    label: "Booking Requests",
    description: "Review couple requests",
    icon: Inbox,
    tone: "border-amber-200/80 bg-amber-100/80 text-amber-700 dark:border-amber-400/25 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    href: "/dashboard/vendor/my-services",
    label: "My Services",
    description: "Manage your listings",
    icon: LayoutGrid,
    tone: "border-[#722F37]/25 bg-[#722F37]/10 text-[#722F37] dark:border-[#e3b3ba]/30 dark:bg-[#722F37]/25 dark:text-[#eec8cd]",
  },
  {
    href: "/dashboard/vendor/subscription",
    label: "Subscription",
    description: "Free or Premium plan",
    icon: Crown,
    tone: "border-gold/35 bg-gold/10 text-gold-strong",
  },
] as const

const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const SERVICE_STATUS_STYLES: Record<ServiceStatus, string> = {
  pending: "border-gold/45 bg-gold/10 text-gold-strong",
  approved:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/35 bg-destructive/10 text-destructive",
}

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

function formatPrice(value: number) {
  return `$${value.toLocaleString("en-US")}`
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "?"
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="size-10 animate-pulse rounded-xl bg-muted" />
      </div>
      <div className="mt-5 h-8 w-12 animate-pulse rounded bg-muted" />
      <div className="mt-2.5 h-3 w-28 animate-pulse rounded bg-muted" />
    </div>
  )
}

function QuickActionSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/60 p-4">
      <div className="size-10 shrink-0 animate-pulse rounded-xl bg-muted" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-3.5 w-24 animate-pulse rounded bg-muted" />
        <div className="h-3 w-32 animate-pulse rounded bg-muted" />
      </div>
    </div>
  )
}

function PanelSkeleton() {
  return (
    <div className="rounded-3xl border border-border/60 bg-card/60">
      <div className="flex items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="space-y-2">
          <div className="h-4 w-40 animate-pulse rounded bg-muted" />
          <div className="h-3 w-28 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-3 w-14 animate-pulse rounded bg-muted" />
      </div>
      <div className="divide-y divide-border/60">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-5 py-3.5">
            <div className="size-9 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-2/5 animate-pulse rounded bg-muted" />
              <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PreviewPanel({
  title,
  description,
  href,
  children,
}: {
  title: string
  description: string
  href: string
  children: React.ReactNode
}) {
  return (
    <section className="flex h-full flex-col rounded-3xl border border-border/70 bg-card shadow-[0_18px_50px_-44px_rgba(42,38,34,0.45)] dark:shadow-[0_20px_60px_-44px_rgba(0,0,0,0.9)]">
      <header className="flex items-start justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-semibold text-foreground">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
        <Link
          href={href}
          className="inline-flex shrink-0 items-center rounded-full border border-border/70 px-3 py-1.5 text-[0.58rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 hover:text-gold-strong focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          View all
        </Link>
      </header>
      {children}
    </section>
  )
}

function EmptyPreview({
  icon,
  title,
  description,
  href,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  href: string
  action: string
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
      <span className="grid size-11 place-items-center rounded-full border border-border bg-muted/50 text-muted-foreground">
        {icon}
      </span>
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
      <Link
        href={href}
        className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-[#722F37] px-4 text-[0.58rem] font-semibold tracking-[0.14em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {action}
      </Link>
    </div>
  )
}

function RecentBookingRequests({ bookings }: { bookings: VendorBooking[] }) {
  return (
    <PreviewPanel
      title="Recent Booking Requests"
      description="Latest requests from couples"
      href="/dashboard/vendor/booking-requests"
    >
      {bookings.length === 0 ? (
        <EmptyPreview
          icon={<Inbox className="size-5" />}
          title="No booking requests yet"
          description="New requests from couples will appear here as soon as they book one of your services."
          href="/dashboard/vendor/booking-requests"
          action="View requests"
        />
      ) : (
        <ul className="divide-y divide-border/60">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <Link
                href="/dashboard/vendor/booking-requests"
                className="flex items-start gap-3 px-5 py-3.5 transition-colors duration-200 outline-none hover:bg-muted/40 focus-visible:bg-muted/40"
              >
                <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted text-[0.6rem] font-semibold text-muted-foreground">
                  {booking.customerImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={booking.customerImage}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    initials(booking.customerName)
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-medium text-foreground">
                      {booking.customerName || "Customer"}
                    </p>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {booking.serviceTitle}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[0.68rem] text-muted-foreground">
                    <CalendarDays className="size-3 shrink-0" />
                    <time dateTime={booking.eventDate}>
                      {formatDate(booking.eventDate)}
                    </time>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PreviewPanel>
  )
}

function RecentServices({ services }: { services: Service[] }) {
  return (
    <PreviewPanel
      title="Recent Services"
      description="Your latest published listings"
      href="/dashboard/vendor/my-services"
    >
      {services.length === 0 ? (
        <EmptyPreview
          icon={<Store className="size-5" />}
          title="No services yet"
          description="Create your first service listing so couples can find and book your wedding business."
          href="/dashboard/vendor/add-service"
          action="Add service"
        />
      ) : (
        <ul className="divide-y divide-border/60">
          {services.map((service) => (
            <li key={service.id}>
              <Link
                href="/dashboard/vendor/my-services"
                className="flex items-center gap-3 px-5 py-3.5 transition-colors duration-200 outline-none hover:bg-muted/40 focus-visible:bg-muted/40"
              >
                <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-muted-foreground">
                  {service.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.coverImage}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <ImageOff className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {service.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {service.category} · {formatPrice(service.price)}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[0.56rem] font-semibold tracking-[0.14em] uppercase",
                    SERVICE_STATUS_STYLES[service.status]
                  )}
                >
                  {SERVICE_STATUS_LABELS[service.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PreviewPanel>
  )
}

export function VendorOverview() {
  const [overview, setOverview] = React.useState<VendorOverview | null>(null)
  const [state, setState] = React.useState<LoadState>("loading")

  const fetchOverview = React.useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(apiUrl("/api/vendor/overview"), {
      cache: "no-store",
      signal,
    })

    if (!response.ok) {
      throw new Error("Failed to load vendor overview")
    }

    const payload = (await response.json()) as {
      overview?: VendorOverview
    }

    if (!payload.overview) {
      throw new Error("Missing overview data")
    }

    return payload.overview
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()

    fetchOverview(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return
        }

        setOverview(data)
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
  }, [fetchOverview])

  // Keep counts and previews fresh after services, bookings, or plan changes.
  React.useEffect(() => {
    let active = true

    function refreshOnFocus() {
      fetchOverview()
        .then((data) => {
          if (!active) {
            return
          }

          setOverview(data)
          setState("success")
        })
        .catch(() => {
          // Keep the last known statistics until the next refresh.
        })
    }

    window.addEventListener("focus", refreshOnFocus)

    return () => {
      active = false
      window.removeEventListener("focus", refreshOnFocus)
    }
  }, [fetchOverview])

  async function retryLoad() {
    setState("loading")

    try {
      setOverview(await fetchOverview())
      setState("success")
    } catch {
      setState("error")
    }
  }

  const isPremium = overview?.plan === "premium"

  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
            Vendor Portal
          </p>
          <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
            Vendor Overview
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Your services, booking requests, and subscription at a glance.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/add-service"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-5 text-[0.64rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Plus className="size-4" />
          Add New Service
        </Link>
      </header>

      {state === "loading" ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <QuickActionSkeleton />
            <QuickActionSkeleton />
            <QuickActionSkeleton />
            <QuickActionSkeleton />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <PanelSkeleton />
            <PanelSkeleton />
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
            Something went wrong while fetching your dashboard statistics.
            Please try again.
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

      {state === "success" && overview ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {summaryCards.map((card) => {
              const Icon = card.icon

              return (
                <article
                  key={card.key}
                  className="rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-44px_rgba(42,38,34,0.45)] transition-colors duration-200 hover:border-gold/40 dark:shadow-[0_20px_60px_-44px_rgba(0,0,0,0.9)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="max-w-[9.5rem] text-sm leading-snug font-medium text-muted-foreground">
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
                  <p className="mt-4 font-display text-[2rem] leading-none font-semibold text-foreground tabular-nums">
                    {overview[card.key]}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {card.subtext}
                  </p>
                </article>
              )
            })}

            <Link
              href="/dashboard/vendor/subscription"
              className="group rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-44px_rgba(42,38,34,0.45)] transition-colors duration-200 outline-none hover:border-gold/40 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:shadow-[0_20px_60px_-44px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="max-w-[9.5rem] text-sm leading-snug font-medium text-muted-foreground">
                  Current Subscription Plan
                </p>
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl border",
                    isPremium
                      ? "border-gold/40 bg-gold/10 text-gold-strong"
                      : "border-border bg-muted/60 text-muted-foreground"
                  )}
                >
                  <Crown className="size-[1.15rem]" />
                </span>
              </div>
              <p className="mt-4 font-display text-[1.6rem] leading-none font-semibold text-foreground">
                {isPremium ? "Premium" : "Free"}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {isPremium
                  ? "Unlimited active services"
                  : `Up to ${FREE_SERVICE_LIMIT} active services`}
                {" · "}
                <span className="text-gold-strong underline-offset-2 group-hover:underline">
                  Manage plan
                </span>
              </p>
            </Link>
          </div>

          <section className="mt-8">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Quick Actions
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {quickActions.map((action) => {
                const Icon = action.icon

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_50px_-46px_rgba(42,38,34,0.45)] transition-colors duration-200 outline-none hover:border-gold/40 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:shadow-[0_20px_60px_-46px_rgba(0,0,0,0.9)]"
                  >
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl border",
                        action.tone
                      )}
                    >
                      <Icon className="size-[1.05rem]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-foreground">
                        {action.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                  </Link>
                )
              })}
            </div>
          </section>

          <div className="mt-6 grid items-stretch gap-4 lg:grid-cols-2">
            <RecentBookingRequests bookings={overview.recentBookings} />
            <RecentServices services={overview.recentServices} />
          </div>
        </>
      ) : null}
    </section>
  )
}
