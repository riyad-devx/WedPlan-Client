"use client"

import * as React from "react"
import Link from "next/link"
import { Dialog } from "@base-ui/react/dialog"
import {
  AlertTriangle,
  CalendarDays,
  CalendarX2,
  Clock,
  Eye,
  ImageOff,
  Loader2,
  MapPin,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { apiUrl } from "@/lib/config/api"
import type {
  BookingListResponse,
  BookingResponse,
  CustomerBooking,
} from "@/lib/types/booking"

import { BookingStatusBadge, BOOKING_STATUS_HELP } from "./booking-status-badge"

type LoadState = "loading" | "error" | "success"
type DetailState = "loading" | "error" | "success"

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

function initialsOf(name: string) {
  return (
    name
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .join("")
      .slice(0, 2)
      .toUpperCase() || "WP"
  )
}

function BookingSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/60 p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="size-20 shrink-0 animate-pulse rounded-xl bg-muted sm:size-24" />
      <div className="flex-1 space-y-3">
        <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/5 animate-pulse rounded bg-muted" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
      </div>
      <div className="h-10 w-full animate-pulse rounded-xl bg-muted sm:w-28" />
    </div>
  )
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
      <p className="inline-flex items-center gap-1.5 text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {icon}
        {label}
      </p>
      <p className="mt-1.5 text-sm font-medium break-words text-foreground">
        {value}
      </p>
    </div>
  )
}

export function CustomerBookings() {
  const { toast } = useToast()

  const [bookings, setBookings] = React.useState<CustomerBooking[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

  const [detailsTarget, setDetailsTarget] =
    React.useState<CustomerBooking | null>(null)
  const [detailsBooking, setDetailsBooking] =
    React.useState<CustomerBooking | null>(null)
  const [detailsState, setDetailsState] = React.useState<DetailState>("loading")
  const [detailsError, setDetailsError] = React.useState("")
  const detailsAbort = React.useRef<AbortController | null>(null)

  const [cancelTarget, setCancelTarget] =
    React.useState<CustomerBooking | null>(null)
  const [isCancelling, setIsCancelling] = React.useState(false)

  const loadBookings = React.useCallback(
    async (signal?: AbortSignal): Promise<CustomerBooking[]> => {
      const response = await fetch(apiUrl("/api/customer/bookings"), {
        cache: "no-store",
        signal,
      })

      if (!response.ok) {
        throw new Error("Failed to load bookings")
      }

      const payload = (await response.json()) as BookingListResponse
      return payload.bookings ?? []
    },
    []
  )

  React.useEffect(() => {
    const controller = new AbortController()

    loadBookings(controller.signal)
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
  }, [loadBookings])

  async function retryLoad() {
    setState("loading")

    try {
      setBookings(await loadBookings())
      setState("success")
    } catch {
      setState("error")
    }
  }

  async function refreshBookings() {
    try {
      setBookings(await loadBookings())
      setState("success")
    } catch {
      // Keep the current list; the next action will surface the error.
    }
  }

  function openDetails(booking: CustomerBooking) {
    detailsAbort.current?.abort()
    const controller = new AbortController()
    detailsAbort.current = controller

    setDetailsTarget(booking)
    setDetailsBooking(null)
    setDetailsError("")
    setDetailsState("loading")

    fetch(apiUrl(`/api/customer/bookings/${booking.id}`), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as
          (BookingResponse & { error?: string }) | null

        if (!response.ok) {
          throw new Error(
            payload?.error ?? "We could not load this booking right now."
          )
        }

        setDetailsBooking(payload?.booking ?? null)
        setDetailsState("success")
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setDetailsError(
          error instanceof Error
            ? error.message
            : "We could not load this booking right now."
        )
        setDetailsState("error")
      })
  }

  function closeDetails() {
    detailsAbort.current?.abort()
    detailsAbort.current = null
    setDetailsTarget(null)
    setDetailsBooking(null)
    setDetailsState("loading")
    setDetailsError("")
  }

  async function confirmCancel() {
    if (!cancelTarget || isCancelling) {
      return
    }

    const target = cancelTarget
    setIsCancelling(true)

    try {
      const response = await fetch(
        apiUrl(`/api/customer/bookings/${target.id}`),
        { method: "PATCH" }
      )

      const payload = (await response.json().catch(() => null)) as {
        booking?: CustomerBooking
        error?: string
      } | null

      if (!response.ok) {
        if (response.status === 409) {
          await refreshBookings()
        }

        throw new Error(
          payload?.error ??
            "We could not cancel this booking. Please try again."
        )
      }

      const updated = payload?.booking

      if (updated) {
        setBookings((current) =>
          current.map((booking) =>
            booking.id === updated.id ? updated : booking
          )
        )
      }

      setCancelTarget(null)
      toast({
        title: "Booking cancelled",
        description: `Your request for ${target.serviceTitle} has been withdrawn.`,
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Could not cancel booking",
        description:
          error instanceof Error
            ? error.message
            : "We could not cancel this booking. Please try again.",
        variant: "error",
      })
    } finally {
      setIsCancelling(false)
    }
  }

  const detailsData = detailsBooking ?? detailsTarget

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
            Customer Dashboard
          </p>
          <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
            My Bookings
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Review every request you have sent to vendors and track its current
            status.
          </p>
          {state === "success" ? (
            <p className="mt-3 text-[0.66rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {bookings.length}{" "}
              {bookings.length === 1 ? "booking request" : "booking requests"}
            </p>
          ) : null}
        </div>

        <Link
          href="/services"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-card/70 px-5 text-[0.64rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Browse Services
        </Link>
      </header>

      {state === "loading" ? (
        <div className="mt-8 space-y-4">
          <BookingSkeleton />
          <BookingSkeleton />
          <BookingSkeleton />
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-8 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load your bookings
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching your booking requests. Please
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

      {state === "success" && bookings.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
            <CalendarX2 className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            No bookings yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            When you request a booking from a vendor, it will appear here with
            its latest status.
          </p>
          <Link
            href="/services"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#722F37] px-6 text-[0.64rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Browse Services
          </Link>
        </div>
      ) : null}

      {state === "success" && bookings.length > 0 ? (
        <div className="mt-8 space-y-4">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_50px_-40px_rgba(42,38,34,0.45)] transition-colors duration-200 hover:border-gold/40 sm:p-5 dark:shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted sm:size-24">
                  {booking.serviceImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-muted-foreground">
                      <ImageOff className="size-6" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-heading text-lg leading-tight font-semibold tracking-tight text-foreground sm:text-xl">
                      {booking.serviceTitle}
                    </h2>
                    <BookingStatusBadge status={booking.status} />
                  </div>

                  <p className="mt-1.5 text-sm text-muted-foreground">
                    Vendor:{" "}
                    <span className="font-medium text-foreground">
                      {booking.vendorName || "WedPlan vendor"}
                    </span>
                    <span aria-hidden className="mx-1.5 text-border">
                      •
                    </span>
                    ${booking.price.toLocaleString("en-US")}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5 shrink-0" />
                      Event: {formatDate(booking.eventDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 shrink-0" />
                      {booking.eventLocation}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5 shrink-0" />
                      Requested: {formatDate(booking.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                  <button
                    type="button"
                    onClick={() => openDetails(booking)}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Eye className="size-3.5" />
                    Details
                  </button>

                  {booking.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(booking)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-destructive px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors duration-200 outline-none hover:bg-destructive/90 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <XCircle className="size-3.5" />
                      Cancel Request
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      <Dialog.Root
        open={detailsTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeDetails()
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[88vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Dialog.Title className="font-display text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-[1.8rem]">
                  {detailsData?.serviceTitle ?? "Booking details"}
                </Dialog.Title>
                <Dialog.Description className="mt-1.5 text-sm text-muted-foreground">
                  Here is the request you sent and the vendor&apos;s contact
                  details.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close booking details"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            {detailsState === "loading" ? (
              <div className="mt-6 space-y-4">
                <div className="h-44 animate-pulse rounded-2xl bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              </div>
            ) : null}

            {detailsState === "error" ? (
              <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-10 text-center">
                <p className="text-sm text-destructive">{detailsError}</p>
                {detailsTarget ? (
                  <button
                    type="button"
                    onClick={() => openDetails(detailsTarget)}
                    className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors hover:border-gold/50"
                  >
                    Try again
                  </button>
                ) : null}
              </div>
            ) : null}

            {detailsState === "success" && detailsBooking ? (
              <div className="mt-5 space-y-5">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border/70 bg-muted">
                  {detailsBooking.serviceImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={detailsBooking.serviceImage}
                      alt={detailsBooking.serviceTitle}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-muted-foreground">
                      <ImageOff className="size-7" />
                    </span>
                  )}
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    Status
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <BookingStatusBadge status={detailsBooking.status} />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {BOOKING_STATUS_HELP[detailsBooking.status]}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/60 p-4">
                  {detailsBooking.vendorImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={detailsBooking.vendorImage}
                      alt=""
                      className="size-11 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-muted text-xs font-semibold text-muted-foreground">
                      {initialsOf(detailsBooking.vendorName)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {detailsBooking.vendorName || "WedPlan vendor"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {detailsBooking.vendorEmail ??
                        `${detailsBooking.serviceCategory} vendor`}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={<CalendarDays className="size-3.5" />}
                    label="Event Date"
                    value={formatDate(detailsBooking.eventDate)}
                  />
                  <InfoItem
                    icon={<MapPin className="size-3.5" />}
                    label="Event Location"
                    value={detailsBooking.eventLocation}
                  />
                  <InfoItem
                    icon={<Clock className="size-3.5" />}
                    label="Requested On"
                    value={formatDate(detailsBooking.createdAt)}
                  />
                  <InfoItem
                    icon={<CalendarDays className="size-3.5" />}
                    label="Starting Price"
                    value={`$${detailsBooking.price.toLocaleString("en-US")}`}
                  />
                </div>

                {detailsBooking.message ? (
                  <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                    <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Your Message
                    </p>
                    <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                      {detailsBooking.message}
                    </p>
                  </div>
                ) : null}

                <div className="flex justify-end border-t border-border/70 pt-4">
                  <Dialog.Close className="inline-flex h-10 items-center justify-center rounded-xl bg-[#722F37] px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    Close
                  </Dialog.Close>
                </div>
              </div>
            ) : null}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isCancelling) {
            setCancelTarget(null)
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-start gap-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
                <AlertTriangle className="size-5" />
              </span>
              <div className="min-w-0">
                <Dialog.Title className="font-heading text-lg font-semibold text-foreground">
                  Cancel this booking request?
                </Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  This withdraws your request for{" "}
                  <span className="font-medium text-foreground">
                    {cancelTarget?.serviceTitle}
                  </span>
                  . This cannot be undone.
                </Dialog.Description>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                disabled={isCancelling}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                Keep booking
              </Dialog.Close>
              <button
                type="button"
                onClick={() => void confirmCancel()}
                disabled={isCancelling}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-destructive px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors duration-200 outline-none hover:bg-destructive/90 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isCancelling ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <XCircle className="size-4" />
                )}
                {isCancelling ? "Cancelling..." : "Yes, cancel request"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
