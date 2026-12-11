import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { AlertCircle, CheckCircle2, Crown, Loader2 } from "lucide-react"
import type Stripe from "stripe"

import { auth } from "@/lib/auth"
import { APP_HOME, isAppRole } from "@/lib/roles"
import { getStripe } from "@/lib/stripe"
import {
  getSubscriptionPeriodEnd,
  syncSubscription,
} from "@/lib/subscription-sync"

export const metadata: Metadata = {
  title: "Subscription confirmed | WedPlan",
}

export const dynamic = "force-dynamic"

type CheckoutSessionParams = {
  session_id?: string | string[]
}

type CheckoutSuccessPageProps = {
  searchParams: Promise<CheckoutSessionParams>
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(value: Date | number | null) {
  if (value === null) {
    return ""
  }

  const date = value instanceof Date ? value : new Date(value * 1000)

  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date)
}

function CheckoutSuccessFallback() {
  return (
    <main className="bg-background">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border/70 bg-card p-6 text-center shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] sm:p-8 dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]">
          <div className="mx-auto grid size-16 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold-strong">
            <Loader2 className="size-6 animate-spin" />
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Confirming your subscription…
          </p>
        </div>
      </div>
    </main>
  )
}

async function CheckoutSuccessContent({
  searchParams,
}: {
  searchParams: Promise<CheckoutSessionParams>
}) {
  const params = await searchParams
  const sessionId =
    typeof params.session_id === "string" ? params.session_id : ""

  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  const role = session.user.role

  if (!isAppRole(role)) {
    redirect("/sign-in")
  }

  if (role !== "vendor") {
    redirect(APP_HOME[role])
  }

  // The query parameter is only a lookup key. Everything shown below comes
  // from Stripe, and the session must belong to the signed-in vendor.
  let checkout: Stripe.Checkout.Session | null = null

  if (sessionId) {
    try {
      checkout = await getStripe().checkout.sessions.retrieve(sessionId, {
        expand: ["subscription"],
      })
    } catch (error) {
      console.error("Could not load the Stripe checkout session:", error)
    }
  }

  const subscriptionRef = checkout?.subscription ?? null
  const subscriptionId =
    typeof subscriptionRef === "string"
      ? subscriptionRef
      : (subscriptionRef?.id ?? null)
  const checkoutVendorId =
    checkout?.client_reference_id ?? checkout?.metadata?.vendorId ?? null

  const isVerifiedSubscription =
    checkout?.mode === "subscription" &&
    checkout.status === "complete" &&
    checkoutVendorId === session.user.id &&
    Boolean(subscriptionId)

  let subscription: Stripe.Subscription | null = null

  if (isVerifiedSubscription && subscriptionId) {
    try {
      // Re-fetch and store the verified subscription state; the webhook is the
      // primary activation path, this is only an immediate confirmation.
      await syncSubscription(subscriptionId)
      subscription = await getStripe().subscriptions.retrieve(subscriptionId)
    } catch (error) {
      console.error("Could not confirm the Stripe subscription:", error)
    }
  }

  if (checkout && subscription) {
    const amountToShow = `$${((checkout.amount_total ?? 0) / 100).toFixed(2)} ${(checkout.currency ?? "usd").toUpperCase()}`
    const periodEnd = getSubscriptionPeriodEnd(subscription)

    return (
      <main className="bg-background">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border/70 bg-card p-6 text-center shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] sm:p-8 dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]">
            <div className="mx-auto grid size-16 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold-strong">
              <CheckCircle2 className="size-8" />
            </div>
            <h1 className="mt-6 font-display text-[2.1rem] leading-[1.08] font-semibold tracking-tight text-foreground sm:text-[2.7rem]">
              Subscription Active!
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your monthly WedPlan Premium subscription is active. Unlimited
              active services and the premium vendor badge are unlocked.
            </p>
            <div className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[#722F37]/8 px-5 py-3.5 dark:bg-[#722F37]/25">
              <Crown className="size-4 shrink-0 text-[#722F37] dark:text-[#E9BFC5]" />
              <span className="text-[0.6rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Premium is now active
              </span>
            </div>
            <div className="mt-8 rounded-2xl border border-border/70 bg-background/60 p-5 text-left">
              <h2 className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Subscription Summary
              </h2>
              <dl className="mt-4 space-y-3">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd className="font-semibold text-foreground">
                    Premium · $25/month
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-muted-foreground">Amount paid</dt>
                  <dd className="font-numeric font-semibold text-foreground tabular-nums">
                    {amountToShow}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-semibold text-foreground capitalize">
                    {subscription.cancel_at_period_end
                      ? "Cancels at period end"
                      : subscription.status}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-muted-foreground">
                    {subscription.cancel_at_period_end
                      ? "Premium ends"
                      : "Next renewal"}
                  </dt>
                  <dd className="font-semibold text-foreground">
                    {formatDate(periodEnd)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="font-semibold text-foreground">
                    {formatDate(checkout.created)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Link
                href="/dashboard/vendor/subscription"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#722F37] px-5 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Go to Subscription
              </Link>
              <Link
                href="/dashboard/vendor"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="bg-background">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-border/70 bg-card p-6 text-center shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] sm:p-8 dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]">
          <div className="mx-auto grid size-16 place-items-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
            <AlertCircle className="size-8" />
          </div>
          <h1 className="mt-6 font-display text-[2.1rem] leading-[1.08] font-semibold tracking-tight text-foreground sm:text-[2.7rem]">
            Payment Not Completed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We couldn&apos;t verify this subscription payment. If you were
            charged, please contact support.
          </p>
          <div className="mt-8">
            <Link
              href="/dashboard/vendor/subscription"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Back to Subscription
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  return (
    <Suspense fallback={<CheckoutSuccessFallback />}>
      <CheckoutSuccessContent searchParams={searchParams} />
    </Suspense>
  )
}
