"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Lock,
  MapPin,
  Send,
} from "lucide-react"

import { apiUrl } from "@/lib/config/api"

type SubmitState = "idle" | "submitting" | "success"

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background/70 pl-10 pr-3.5 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60"

function todayValue() {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function BookingForm({
  serviceId,
  restriction,
  bookingsHref,
}: {
  serviceId: string
  restriction: string | null
  bookingsHref?: string | null
}) {
  const [eventDate, setEventDate] = React.useState("")
  const [eventLocation, setEventLocation] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [state, setState] = React.useState<SubmitState>("idle")
  const [error, setError] = React.useState("")

  const minDate = todayValue()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (state === "submitting" || restriction) {
      return
    }

    setError("")
    setState("submitting")

    try {
      const response = await fetch(apiUrl("/api/bookings"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          eventDate,
          eventLocation,
          message,
        }),
      })

      const payload = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(
          payload?.error ??
            "We could not send your booking request. Please try again.",
        )
      }

      setState("success")
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not send your booking request. Please try again.",
      )
      setState("idle")
    }
  }

  function resetForm() {
    setEventDate("")
    setEventLocation("")
    setMessage("")
    setError("")
    setState("idle")
  }

  return (
    <aside className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] sm:p-7 lg:sticky lg:top-24 dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]">
      <h2 className="font-display text-[1.7rem] leading-tight font-semibold tracking-tight text-foreground">
        Request a Booking
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Reserve this vendor for your wedding date and share celebration details.
      </p>

      {restriction ? (
        <div className="mt-6 flex gap-3 rounded-xl border border-gold/40 bg-gold/5 p-4">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gold/15 text-gold-strong">
            <Lock className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Booking unavailable
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {restriction}
            </p>
          </div>
        </div>
      ) : null}

      {!restriction && state === "success" ? (
        <div className="mt-6 rounded-xl border border-gold/40 bg-gold/5 p-5 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-gold/15 text-gold-strong">
            <CheckCircle2 className="size-5" />
          </span>
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Booking request sent
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            The vendor will review your request and get back to you shortly.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-4 text-[0.62rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Send another request
            </button>
            {bookingsHref ? (
              <Link
                href={bookingsHref}
                className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                View my bookings
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      {!restriction && state !== "success" ? (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="event-date"
              className="text-sm font-semibold text-foreground"
            >
              Event Date
            </label>
            <div className="relative">
              <CalendarDays
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="event-date"
                type="date"
                required
                min={minDate}
                value={eventDate}
                onChange={(event) => setEventDate(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="event-location"
              className="text-sm font-semibold text-foreground"
            >
              Event Location / Venue
            </label>
            <div className="relative">
              <MapPin
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="event-location"
                type="text"
                required
                maxLength={160}
                placeholder="e.g. Meadowood Estate, Napa, CA"
                value={eventLocation}
                onChange={(event) => setEventLocation(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="event-message"
              className="text-sm font-semibold text-foreground"
            >
              Additional Message{" "}
              <span className="font-normal text-muted-foreground">
                (Optional)
              </span>
            </label>
            <textarea
              id="event-message"
              rows={4}
              maxLength={1000}
              placeholder="Share your guest count, timeline, or special preferences..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="w-full resize-none rounded-xl border border-border bg-background/70 px-3.5 py-3 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-xs leading-relaxed text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={state === "submitting"}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-all duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
          >
            {state === "submitting" ? (
              <>
                <Loader2 aria-hidden className="size-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send aria-hidden className="size-4" />
                Send Booking Request
              </>
            )}
          </button>
        </form>
      ) : null}
    </aside>
  )
}
