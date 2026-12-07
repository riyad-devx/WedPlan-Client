"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { signIn } from "@/lib/auth-client"
import { APP_HOME, isAppRole } from "@/lib/roles"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default function SignInPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)
  const [formError, setFormError] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  )

  const isBusy = isSubmitting || isGoogleLoading

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (params.get("error") !== "google") {
      return
    }

    toast({
      variant: "error",
      title: "Google sign-in did not complete",
      description: "Please try again, or sign in with your email.",
    })
    window.history.replaceState({}, "", window.location.pathname)
  }, [toast])

  function clearFieldError(name: string) {
    setFieldErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function validateForm() {
    const errors: Record<string, string> = {}

    if (!email.trim()) {
      errors.email = "Please enter your email address."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address."
    }

    if (!password) {
      errors.password = "Please enter your password."
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    if (!validateForm()) {
      toast({
        variant: "error",
        title: "Please check the form",
        description: "Enter your email and password to continue.",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const requestedPath = new URLSearchParams(window.location.search).get(
        "callbackURL",
      )
      const callbackUrl = requestedPath
        ? `${window.location.origin}${requestedPath.startsWith("/") ? requestedPath : `/${requestedPath}`}`
        : null
      const { data, error } = await signIn.email({
        email: email.trim(),
        password,
        callbackURL: callbackUrl ?? undefined,
      })

      if (error) {
        const message =
          error.message ||
          "We could not sign you in. Please check your details and try again."
        setFormError(message)
        toast({
          variant: "error",
          title: "Sign-in failed",
          description: message,
        })
        return
      }

      const storedRole = data?.user?.role
      const resolvedRole = isAppRole(storedRole) ? storedRole : "customer"
      const redirectTo = callbackUrl ?? APP_HOME[resolvedRole]

      toast({
        variant: "success",
        title: "Welcome back",
        description: "Signing you in to your dashboard.",
      })
      router.push(redirectTo)
      router.refresh()
    } catch {
      const message =
        "Something went wrong while signing you in. Please try again."
      setFormError(message)
      toast({
        variant: "error",
        title: "Sign-in failed",
        description: message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isBusy) {
      return
    }

    setFormError("")
    setIsGoogleLoading(true)

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/auth/redirect",
        newUserCallbackURL: "/auth/redirect",
        errorCallbackURL: "/sign-in?error=google",
      })

      if (error) {
        const errorMessage = error.message || ""
        const message = errorMessage.includes("Provider not found")
          ? "Google sign-in is not configured on this server yet. Please sign in with your email."
          : errorMessage ||
            "Google sign-in could not start. Please try again or use email."
        setFormError(message)
        toast({
          variant: "error",
          title: "Google sign-in failed",
          description: message,
        })
        setIsGoogleLoading(false)
      }
    } catch (error) {
      const message =
        error instanceof Error && error.message.includes("Provider not found")
          ? "Google sign-in is not configured on this server yet. Please sign in with your email."
          : "Google sign-in could not start. Please try again or use email."
      setFormError(message)
      toast({
        variant: "error",
        title: "Google sign-in failed",
        description: message,
      })
      setIsGoogleLoading(false)
    }
  }

  return (
    <main className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-28 size-[30rem] rounded-full bg-gold/10 blur-3xl dark:bg-gold/[0.07]" />
        <div className="absolute -right-24 bottom-0 size-[28rem] rounded-full bg-[#e8c9a0]/20 blur-3xl dark:bg-gold/[0.06]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      <section className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 lg:py-10">
        <div className="overflow-hidden rounded-[2rem] border border-gold/20 bg-card/90 shadow-[0_35px_80px_-45px_rgba(42,38,34,0.55)] lg:grid lg:grid-cols-[0.72fr_1fr] dark:shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
          <div className="relative hidden min-h-[560px] lg:block">
            <Image
              src="/images/wedding/hero-couple.jpg"
              alt="A bride and groom sharing a quiet moment on their wedding day"
              fill
              priority
              sizes="(min-width: 1024px) 36vw, 100vw"
              className="animate-hero-scale object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#160f0a]/95 via-[#160f0a]/35 to-[#160f0a]/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#160f0a]/45 via-transparent to-transparent" />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#f0dfc1]/25 bg-[#160f0a]/25 px-3 py-1.5 text-[0.6rem] font-semibold tracking-[0.22em] text-[#f3e5cc] uppercase backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-[#d8bc8a]" />
                WedPlan
              </span>
              <span className="font-heading text-base text-[#f6ead8]/80 italic">
                est. forever
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-6 xl:p-7">
              <p className="max-w-md font-heading text-[2rem] leading-[1.04] font-medium text-[#fbf5ea] xl:text-[2.35rem]">
                Welcome back to your{" "}
                <span className="text-[#e3c58f] italic">big day.</span>
              </p>
              <p className="mt-3 max-w-sm text-[0.82rem] leading-relaxed text-[#e9dcc8]/75">
                Pick up right where you left off — your saved vendors, bookings,
                and every little detail are waiting for you.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { icon: Heart, label: "Saved favourites" },
                  { icon: CalendarCheck, label: "Direct booking" },
                  { icon: BadgeCheck, label: "Trusted vendors" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 rounded-full border border-[#f0dfc1]/15 bg-[#f8eddc]/10 px-2.5 py-1.5 text-[0.62rem] font-medium tracking-wide text-[#f1e3cb] backdrop-blur-md"
                  >
                    <Icon className="size-3 text-[#d8bc8a]" />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="w-full">
              <div className="relative overflow-hidden lg:hidden">
                <div className="relative h-32">
                  <Image
                    src="/images/wedding/hero-venue.jpg"
                    alt="A romantic wedding venue dressed with flowers"
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 1px, (min-width: 640px) 90vw, calc(100vw - 2rem)"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#160f0a]/90 via-[#160f0a]/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-heading text-xl leading-tight text-[#fbf5ea]">
                      Good to see you{" "}
                      <span className="text-[#e3c58f] italic">again.</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="animate-hero-rise p-5 sm:p-6 lg:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.08] px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-gold-strong uppercase">
                      <Heart className="size-3 fill-current" />
                      Welcome back
                    </span>
                    <h1 className="mt-3 font-heading text-[1.9rem] leading-[1.06] font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
                      Sign in to your{" "}
                      <span className="text-gold-strong italic">WedPlan</span>{" "}
                      story
                    </h1>
                    <p className="mt-2 max-w-md text-[0.82rem] leading-relaxed text-muted-foreground">
                      Your saved vendors, bookings, and plans are right where
                      you left them.
                    </p>
                  </div>

                  <span
                    aria-hidden
                    className="hidden size-10 shrink-0 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong sm:grid"
                  >
                    <Sparkles className="size-4" />
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={handleGoogleSignIn}
                  className="mt-5 h-11 w-full rounded-xl border-border/80 bg-background/70 text-sm font-medium shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-muted/60"
                >
                  {isGoogleLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <GoogleIcon />
                  )}
                  {isGoogleLoading
                    ? "Connecting to Google..."
                    : "Continue with Google"}
                </Button>

                <div className="my-5 flex items-center gap-3 text-[0.62rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                  <span className="h-px flex-1 bg-border" />
                  or sign in with email
                  <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Field
                    id="email"
                    label="Email address"
                    error={fieldErrors.email}
                  >
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
                        <Mail className="size-4" />
                      </span>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        spellCheck={false}
                        placeholder="you@example.com"
                        value={email}
                        disabled={isBusy}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={
                          fieldErrors.email ? "email-error" : undefined
                        }
                        onChange={(event) => {
                          setEmail(event.target.value)
                          clearFieldError("email")
                        }}
                        className="h-11 w-full rounded-xl border border-border bg-background/70 pr-4 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
                      />
                    </div>
                  </Field>

                  <Field
                    id="password"
                    label="Password"
                    error={fieldErrors.password}
                  >
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
                        <LockKeyhole className="size-4" />
                      </span>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        disabled={isBusy}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={
                          fieldErrors.password ? "password-error" : undefined
                        }
                        onChange={(event) => {
                          setPassword(event.target.value)
                          clearFieldError("password")
                        }}
                        className="h-11 w-full rounded-xl border border-border bg-background/70 pr-12 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
                      />
                      <button
                        type="button"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((current) => !current)}
                        className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </Field>

                  {formError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      <span className="leading-relaxed">{formError}</span>
                    </div>
                  ) : null}

                  <Button
                    type="submit"
                    disabled={isBusy}
                    className="h-11 w-full rounded-xl bg-gradient-to-r from-gold via-[#c6a46b] to-gold-strong text-[0.72rem] font-semibold tracking-[0.16em] text-[#1b1917] uppercase shadow-[0_18px_38px_-18px_rgba(176,141,87,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-18px_rgba(176,141,87,1)] active:translate-y-0 disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <ArrowRight />
                    )}
                    {isSubmitting ? "Signing in..." : "Sign in to my account"}
                  </Button>
                </form>

                <p className="mt-5 text-center text-sm text-muted-foreground">
                  New to WedPlan?{" "}
                  <Link
                    href="/sign-up"
                    className="font-semibold text-gold-strong underline-offset-4 transition-colors hover:text-gold hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
