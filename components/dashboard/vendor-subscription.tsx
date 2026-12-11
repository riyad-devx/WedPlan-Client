"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Dialog } from "@base-ui/react/dialog"
import {
  AlertTriangle,
  BadgeCheck,
  CalendarDays,
  Check,
  CreditCard,
  Crown,
  Loader2,
  Sparkles,
  X,
} from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { FREE_SERVICE_LIMIT, type VendorPlan } from "@/lib/plans"
import { cn } from "@/lib/utils"

const FREE_FEATURES = [
  "Maximum 3 Active Services",
  "Basic Vendor Dashboard",
  "Booking Request Management",
]

const PREMIUM_FEATURES = [
  "Unlimited Active Services",
  "Premium Vendor Badge",
  "All Free Plan Features",
]

export type CheckoutStatus = "success" | "already" | "cancelled" | "error"

export type VendorSubscriptionState = {
  status: string | null
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
}

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  trialing: "Trialing",
  past_due: "Past due",
  canceled: "Cancelled",
  incomplete: "Incomplete",
  incomplete_expired: "Expired",
  unpaid: "Unpaid",
  paused: "Paused",
  expired: "Expired",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

function formatDate(value: Date | null) {
  return value && !Number.isNaN(value.getTime())
    ? dateFormatter.format(value)
    : null
}

export function VendorSubscription({
  currentPlan,
  activeCount,
  checkoutStatus = null,
  subscription = null,
}: {
  currentPlan: VendorPlan
  activeCount: number
  checkoutStatus?: CheckoutStatus | null
  subscription?: VendorSubscriptionState | null
}) {
  const { toast } = useToast()
  const router = useRouter()

  const plan = currentPlan
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [cancelConfirmOpen, setCancelConfirmOpen] = React.useState(false)
  const [isCancelling, setIsCancelling] = React.useState(false)
  const [cancelError, setCancelError] = React.useState("")
  const [isRedirecting, setIsRedirecting] = React.useState(false)
  const handledCheckoutStatus = React.useRef<CheckoutStatus | null>(null)

  const isPremium = plan === "premium"
  const usagePercent = Math.min(
    100,
    Math.round((activeCount / FREE_SERVICE_LIMIT) * 100)
  )

  const subscriptionStatus = subscription?.status ?? null
  const periodEnd = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd)
    : null
  const hasValidPeriodEnd = Boolean(formatDate(periodEnd))
  const cancelAtPeriodEnd = subscription?.cancelAtPeriodEnd === true
  const isPastDue = subscriptionStatus === "past_due"
  const showSubscriptionPanel = Boolean(subscriptionStatus || hasValidPeriodEnd)
  const statusLabel = subscriptionStatus
    ? (STATUS_LABELS[subscriptionStatus] ?? subscriptionStatus)
    : "Active"

  async function handleCancelSubscription() {
    if (isCancelling) {
      return
    }

    setIsCancelling(true)
    setCancelError("")

    try {
      const response = await fetch("/api/vendor/subscription/cancel", {
        method: "POST",
      })
      const payload = (await response.json().catch(() => null)) as {
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(
          payload?.error ??
            "We could not cancel your subscription. Please try again."
        )
      }

      setCancelConfirmOpen(false)
      toast({
        variant: "success",
        title: "Cancellation scheduled",
        description:
          "You keep Premium until the end of the current billing period and will not be charged again.",
      })
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We could not cancel your subscription. Please try again."

      setCancelError(message)
      toast({
        variant: "error",
        title: "Subscription not cancelled",
        description: message,
      })
    } finally {
      setIsCancelling(false)
    }
  }

  // Stripe returns to the subscription page with a status after checkout, or
  // with ?checkout=cancelled when the vendor backs out.
  React.useEffect(() => {
    if (!checkoutStatus || handledCheckoutStatus.current === checkoutStatus) {
      return
    }

    handledCheckoutStatus.current = checkoutStatus

    if (checkoutStatus === "success") {
      toast({
        variant: "success",
        title: "Payment received — you're now on Premium",
        description:
          "Unlimited active services and the premium vendor badge are unlocked.",
      })
    } else if (checkoutStatus === "already") {
      toast({
        variant: "info",
        title: "You're already on Premium",
        description:
          "No payment was taken. Your Premium plan is already active.",
      })
    } else if (checkoutStatus === "cancelled") {
      toast({
        variant: "info",
        title: "Checkout cancelled",
        description: "Your plan is unchanged. You can upgrade any time.",
      })
    } else {
      toast({
        variant: "error",
        title: "Payment not completed",
        description:
          "We couldn't verify this checkout. If you were charged, please contact support.",
      })
    }

    router.replace("/dashboard/vendor/subscription")
  }, [checkoutStatus, router, toast])

  return (
    <section>
      <header>
        <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
          Vendor Portal
        </p>
        <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
          Subscription
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Choose the plan that fits your wedding business. Plan changes apply
          instantly to your account.
        </p>
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-5 py-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid size-11 shrink-0 place-items-center rounded-xl border",
              isPremium
                ? "border-gold/40 bg-gold/10 text-gold-strong"
                : "border-border bg-muted/60 text-muted-foreground"
            )}
          >
            {isPremium ? (
              <Crown className="size-5" />
            ) : (
              <BadgeCheck className="size-5" />
            )}
          </span>
          <div>
            <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Current plan
            </p>
            <p className="mt-0.5 font-heading text-lg font-semibold text-foreground">
              {isPremium ? "Premium Plan" : "Free Plan"}
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          {isPremium
            ? "Unlimited active services"
            : `${activeCount} of ${FREE_SERVICE_LIMIT} active services used`}
        </p>
      </div>

      {showSubscriptionPanel ? (
        <div className="mt-6 max-w-4xl rounded-2xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-gold/35 bg-gold/10 text-gold-strong">
                <CreditCard className="size-5" />
              </span>
              <div>
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Subscription
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
                      isPastDue
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : subscriptionStatus === "active" ||
                            subscriptionStatus === "trialing"
                          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-border bg-muted/60 text-muted-foreground"
                    )}
                  >
                    {statusLabel}
                  </span>
                  {cancelAtPeriodEnd ? (
                    <span className="inline-flex items-center rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
                      Cancels at period end
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {hasValidPeriodEnd ? (
              <div className="text-left sm:text-right">
                <p className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  {cancelAtPeriodEnd ? "Premium ends" : "Next renewal"}
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-numeric text-sm font-semibold text-foreground sm:justify-end">
                  <CalendarDays className="size-4 text-muted-foreground" />
                  {formatDate(periodEnd)}
                </p>
              </div>
            ) : null}
          </div>

          {isPastDue ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-xs leading-relaxed text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                Your last payment failed. Premium stays available until
                {hasValidPeriodEnd ? ` ${formatDate(periodEnd)}` : " the end of the paid period"}
                , then your account moves to the Free plan unless the payment
                succeeds.
              </span>
            </div>
          ) : null}

          {cancelAtPeriodEnd ? (
            <p className="mt-4 rounded-xl border border-gold/40 bg-gold/5 p-3.5 text-xs leading-relaxed text-muted-foreground">
              Your subscription is scheduled to cancel
              {hasValidPeriodEnd ? ` on ${formatDate(periodEnd)}` : ""}. You keep
              Premium until then and will not be charged again.
            </p>
          ) : isPremium ? (
            <div className="mt-4 flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your subscription renews automatically. Cancel any time and
                keep Premium until the paid period ends.
              </p>
              <button
                type="button"
                onClick={() => setCancelConfirmOpen(true)}
                disabled={isCancelling}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-destructive/40 bg-destructive/5 px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-destructive uppercase transition-colors duration-200 outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCancelling ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : null}
                Cancel Subscription
              </button>
            </div>
          ) : null}

          {cancelError ? (
            <p role="alert" className="mt-3 text-xs font-medium text-destructive">
              {cancelError}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 grid max-w-4xl gap-4 md:grid-cols-2">
        <article
          className={cn(
            "flex h-full flex-col rounded-3xl border bg-card p-6 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]",
            plan === "free" ? "border-gold/45" : "border-border/70"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl leading-tight font-semibold tracking-tight text-foreground">
                Free Plan
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Everything you need to start taking booking requests.
              </p>
              <p className="mt-2 font-numeric text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                $0 USD
              </p>
            </div>
            {plan === "free" ? <CurrentPlanChip /> : null}
          </div>

          <ul className="mt-6 space-y-3">
            {FREE_FEATURES.map((feature) => (
              <Feature key={feature}>{feature}</Feature>
            ))}
          </ul>

          {plan === "free" ? (
            <div className="mt-auto border-t border-border/70 pt-5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-foreground">
                  Active services
                </span>
                <span className="font-numeric text-muted-foreground tabular-nums">
                  {activeCount} / {FREE_SERVICE_LIMIT}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-gold transition-[width] duration-300"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {activeCount >= FREE_SERVICE_LIMIT
                  ? "You have reached the free plan limit. Upgrade to publish more services."
                  : "Publish up to three active services on the free plan."}
              </p>
            </div>
          ) : (
            <p className="mt-auto border-t border-border/70 pt-5 text-xs text-muted-foreground">
              Included with your Premium plan.
            </p>
          )}
        </article>

        <article
          className={cn(
            "relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]",
            plan === "premium" ? "border-gold/60" : "border-gold/35"
          )}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-gold/12 to-transparent"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <h2 className="inline-flex items-center gap-2 font-display text-2xl leading-tight font-semibold tracking-tight text-foreground">
                Premium Plan
                <Sparkles className="size-4 text-gold-strong" />
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                For vendors ready to grow beyond the basics.
              </p>
              <p className="mt-2 font-numeric text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                $25 USD <span className="text-sm font-medium text-muted-foreground">/ month</span>
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Billed monthly, cancel any time.
              </p>
            </div>
            {plan === "premium" ? <CurrentPlanChip /> : null}
          </div>

          <ul className="relative mt-6 space-y-3">
            {PREMIUM_FEATURES.map((feature) => (
              <Feature key={feature} premium>
                {feature}
              </Feature>
            ))}
          </ul>

          <div className="relative mt-auto border-t border-border/70 pt-5">
            {plan === "premium" ? (
              <button
                type="button"
                disabled
                className="inline-flex h-11 w-full cursor-default items-center justify-center rounded-xl border border-gold/45 bg-gold/10 text-[0.64rem] font-semibold tracking-[0.16em] text-gold-strong uppercase"
              >
                Current plan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-5 text-[0.64rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Crown className="size-4" />
                Upgrade to Premium
              </button>
            )}
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Your active services stay live after upgrading.
            </p>
          </div>
        </article>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href="/dashboard/vendor/my-services"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Manage My Services
        </Link>
      </div>

      <Dialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/35 bg-gold/10 text-gold-strong">
                  <Crown className="size-5" />
                </span>
                <div className="min-w-0">
                  <Dialog.Title className="font-heading text-lg font-semibold text-foreground">
                    Upgrade to Premium?
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    You&apos;ll be redirected to Stripe&apos;s secure checkout
                    to start your monthly Premium subscription. Premium unlocks
                    automatically once the payment is confirmed.
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                aria-label="Close upgrade confirmation"
                disabled={isRedirecting}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none disabled:opacity-50"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                disabled={isRedirecting}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                Not now
              </Dialog.Close>
              <form
                action="/api/checkout_sessions"
                method="POST"
                className="contents"
                onSubmit={() => setIsRedirecting(true)}
              >
                <button
                  type="submit"
                  disabled={isRedirecting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isRedirecting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CreditCard className="size-4" />
                  )}
                  {isRedirecting ? "Redirecting..." : "Checkout"}
                </button>
              </form>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={cancelConfirmOpen} onOpenChange={setCancelConfirmOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-destructive/35 bg-destructive/10 text-destructive">
                  <AlertTriangle className="size-5" />
                </span>
                <div className="min-w-0">
                  <Dialog.Title className="font-heading text-lg font-semibold text-foreground">
                    Cancel Subscription?
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {hasValidPeriodEnd
                      ? `You keep Premium until ${formatDate(periodEnd)}. After that your account moves to the Free plan and you will not be charged again.`
                      : "You keep Premium until the end of the paid period. After that your account moves to the Free plan and you will not be charged again."}
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close
                aria-label="Close cancellation confirmation"
                disabled={isCancelling}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none disabled:opacity-50"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                disabled={isCancelling}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                Keep Subscription
              </Dialog.Close>
              <button
                type="button"
                onClick={() => void handleCancelSubscription()}
                disabled={isCancelling}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-destructive px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors duration-200 outline-none hover:bg-destructive/90 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isCancelling ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                {isCancelling ? "Cancelling..." : "Cancel Subscription"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}

function Feature({
  children,
  premium,
}: {
  children: React.ReactNode
  premium?: boolean
}) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-foreground">
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
          premium
            ? "border-gold/35 bg-gold/10 text-gold-strong"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        )}
      >
        <Check className="size-3" />
      </span>
      <span>{children}</span>
    </li>
  )
}

function CurrentPlanChip() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 text-[0.56rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
      Current plan
    </span>
  )
}
