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
  Camera,
  Check,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  LockKeyhole,
  Mail,
  Sparkles,
  Store,
  Upload,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { authClient, signIn, signUp } from "@/lib/auth-client"
import {
  APP_HOME,
  DEFAULT_PUBLIC_ROLE,
  ROLE_COOKIE,
  isPublicRole,
  type PublicRole,
} from "@/lib/roles"
import { cn } from "@/lib/utils"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

function writeRoleCookie(role: PublicRole) {
  if (typeof document === "undefined") {
    return
  }

  const secure = window.location.protocol === "https:" ? "; secure" : ""
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=600; samesite=lax${secure}`
}

function clearRoleCookie() {
  if (typeof document === "undefined") {
    return
  }

  const secure = window.location.protocol === "https:" ? "; secure" : ""
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; samesite=lax${secure}`
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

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

function RoleOption({
  value,
  selected,
  onSelect,
  icon: Icon,
  title,
  description,
  disabled,
}: {
  value: PublicRole
  selected: boolean
  onSelect: (value: PublicRole) => void
  icon: LucideIcon
  title: string
  description: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect(value)}
      className={cn(
        "group relative flex items-start gap-2.5 rounded-2xl border p-3.5 text-left transition-all duration-200 outline-none disabled:cursor-not-allowed disabled:opacity-60",
        selected
          ? "border-gold/70 bg-gold/10 shadow-[0_16px_34px_-26px_rgba(176,141,87,0.9)]"
          : "border-border bg-background/60 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-muted/50"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border transition-colors",
          selected
            ? "border-gold/40 bg-gold/15 text-gold-strong"
            : "border-border bg-muted/60 text-muted-foreground group-hover:text-foreground"
        )}
      >
        <Icon className="size-4" />
      </span>

      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[0.82rem] font-semibold text-foreground">
          {title}
          {selected ? (
            <span className="grid size-4 place-items-center rounded-full bg-gold text-[#1b1917]">
              <Check className="size-2.5" strokeWidth={3} />
            </span>
          ) : null}
        </span>
        <span className="mt-1 block text-[0.72rem] leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
    </button>
  )
}

export default function SignUpPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [role, setRole] = React.useState<PublicRole>(DEFAULT_PUBLIC_ROLE)
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [previewUrl, setPreviewUrl] = React.useState("")
  const [pendingImage, setPendingImage] = React.useState<File | null>(null)
  const [imageUrl, setImageUrl] = React.useState("")
  const [isUploading, setIsUploading] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)
  const [formError, setFormError] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  )

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const objectUrlRef = React.useRef<string | null>(null)

  const isBusy = isSubmitting || isGoogleLoading
  const initials = getInitials(fullName)

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (params.get("error") !== "google") {
      return
    }

    toast({
      variant: "error",
      title: "Google sign-in did not complete",
      description: "Please try again, or create an account with your email.",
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

    if (!fullName.trim()) {
      errors.fullName = "Please enter your full name."
    }

    if (!email.trim()) {
      errors.email = "Please enter your email address."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address."
    }

    if (!password) {
      errors.password = "Create a password."
    } else if (password.length < 6) {
      errors.password = "Use at least 6 characters."
    } else if (!/[A-Z]/.test(password)) {
      errors.password = "Add at least one uppercase letter."
    } else if (!/[a-z]/.test(password)) {
      errors.password = "Add at least one lowercase letter."
    }

    if (isUploading) {
      errors.image = "Please wait for your photo to finish uploading."
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file || isUploading) {
      return
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast({
        variant: "error",
        title: "Unsupported image",
        description: "Choose a JPG, PNG, WebP, or GIF image.",
      })
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      toast({
        variant: "error",
        title: "Image is too large",
        description: "Please choose an image under 5 MB.",
      })
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    // The upload endpoint requires a signed-in account, so the file is only
    // uploaded after sign-up succeeds. The local object URL is the preview.
    const localPreview = URL.createObjectURL(file)
    objectUrlRef.current = localPreview
    setPreviewUrl(localPreview)
    setImageUrl("")
    setPendingImage(file)
    clearFieldError("image")

    toast({
      variant: "success",
      title: "Photo selected",
      description: "It will be uploaded when your account is created.",
    })
  }

  function clearImage() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }

    setPreviewUrl("")
    setImageUrl("")
    setPendingImage(null)
    clearFieldError("image")
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    if (!validateForm()) {
      toast({
        variant: "error",
        title: "Please check the form",
        description: "A few details need your attention before we continue.",
      })
      return
    }

    setIsSubmitting(true)
    writeRoleCookie(role)

    try {
      const { data, error } = await signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        image: imageUrl || undefined,
        callbackURL: APP_HOME[role],
        // Vendors only: the server stores it on the user document and drops
        // it for every other role.
        businessName:
          role === "vendor" && businessName.trim()
            ? businessName.trim()
            : undefined,
      })

      if (error) {
        const message =
          error.message || "We could not create your account. Please try again."
        setFormError(message)
        toast({
          variant: "error",
          title: "Registration failed",
          description: message,
        })
        return
      }

      // The account now exists and its session cookie is set, so the picked
      // photo can be uploaded through the authenticated endpoint.
      if (pendingImage) {
        setIsUploading(true)
        let photoUploaded = false

        try {
          const formData = new FormData()
          formData.append("file", pendingImage)

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          })
          const payload = (await response.json().catch(() => null)) as {
            url?: string
          } | null

          if (response.ok && payload?.url) {
            photoUploaded = true
            setImageUrl(payload.url)
            await authClient.updateUser({ image: payload.url })
          }
        } catch {
          // A failed photo must never undo a successful registration.
        } finally {
          setIsUploading(false)
        }

        if (!photoUploaded) {
          toast({
            variant: "error",
            title: "Photo upload failed",
            description:
              "Your account was created, but the profile photo could not be uploaded.",
          })
        }
      }

      const storedRole = data?.user?.role
      const resolvedRole = isPublicRole(storedRole) ? storedRole : role

      clearRoleCookie()
      toast({
        variant: "success",
        title: "Welcome to WedPlan",
        description: `Your ${resolvedRole} account is ready. Taking you to your dashboard.`,
      })
      router.push(APP_HOME[resolvedRole])
      router.refresh()
    } catch {
      const message =
        "Something went wrong while creating your account. Please try again."
      setFormError(message)
      toast({
        variant: "error",
        title: "Registration failed",
        description: message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    if (isBusy || isUploading) {
      return
    }

    setFormError("")
    setIsGoogleLoading(true)
    writeRoleCookie(role)

    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/auth/redirect",
        newUserCallbackURL: "/auth/redirect",
        errorCallbackURL: "/sign-up?error=google",
      })

      if (error) {
        clearRoleCookie()
        const errorMessage = error.message || ""
        const message = errorMessage.includes("Provider not found")
          ? "Google sign-in is not configured on this server yet. Please create an account with your email."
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
      clearRoleCookie()
      const message =
        error instanceof Error && error.message.includes("Provider not found")
          ? "Google sign-in is not configured on this server yet. Please create an account with your email."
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

  const passwordChecks = [
    { label: "6+ characters", met: password.length >= 6 },
    { label: "Uppercase letter", met: /[A-Z]/.test(password) },
    { label: "Lowercase letter", met: /[a-z]/.test(password) },
  ]

  return (
    <main className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-28 size-[30rem] rounded-full bg-gold/10 blur-3xl dark:bg-gold/[0.07]" />
        <div className="absolute -right-24 bottom-0 size-[28rem] rounded-full bg-[#e8c9a0]/20 blur-3xl dark:bg-gold/[0.06]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      </div>

      <section className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 lg:py-10">
        <div className="overflow-hidden rounded-[2rem] border border-gold/20 bg-card/90 shadow-[0_35px_80px_-45px_rgba(42,38,34,0.55)] lg:grid lg:grid-cols-[0.72fr_1fr] dark:shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
          <div className="relative hidden min-h-[620px] lg:block">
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
                Every love story deserves a{" "}
                <span className="text-[#e3c58f] italic">
                  beautiful beginning.
                </span>
              </p>
              <p className="mt-3 max-w-sm text-[0.82rem] leading-relaxed text-[#e9dcc8]/75">
                Join couples and trusted wedding artisans in one thoughtfully
                curated space — from the first idea to the final toast.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { icon: Sparkles, label: "6+ Categories" },
                  { icon: BadgeCheck, label: "100% Vetted" },
                  { icon: CalendarCheck, label: "Direct Booking" },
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
                <div className="relative h-36">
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
                      Your forever starts with a{" "}
                      <span className="text-[#e3c58f] italic">
                        beautiful plan.
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="animate-hero-rise p-5 sm:p-6 lg:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.08] px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-gold-strong uppercase">
                      <Heart className="size-3 fill-current" />
                      Create account
                    </span>
                    <h1 className="mt-3 font-heading text-[1.9rem] leading-[1.06] font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
                      Begin your{" "}
                      <span className="text-gold-strong italic">WedPlan</span>{" "}
                      story
                    </h1>
                    <p className="mt-2 max-w-md text-[0.82rem] leading-relaxed text-muted-foreground">
                      Create a free account to discover trusted vendors, save
                      your favourite venues, and plan every detail with
                      confidence.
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
                  disabled={isBusy || isUploading}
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
                  or sign up with email
                  <span className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Field
                    id="full-name"
                    label="Full name"
                    error={fieldErrors.fullName}
                  >
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
                        <UserRound className="size-4" />
                      </span>
                      <input
                        id="full-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Aarav & Meera"
                        value={fullName}
                        disabled={isBusy}
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        aria-describedby={
                          fieldErrors.fullName ? "full-name-error" : undefined
                        }
                        onChange={(event) => {
                          setFullName(event.target.value)
                          clearFieldError("fullName")
                        }}
                        className="h-11 w-full rounded-xl border border-border bg-background/70 pr-4 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
                      />
                    </div>
                  </Field>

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
                        autoComplete="new-password"
                        placeholder="Create a strong password"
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

                    <div className="flex flex-wrap gap-2 pt-1">
                      {passwordChecks.map((check) => (
                        <span
                          key={check.label}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.65rem] font-medium transition-colors",
                            check.met
                              ? "border-gold/30 bg-gold/10 text-gold-strong"
                              : "border-border bg-muted/40 text-muted-foreground"
                          )}
                        >
                          <Check
                            className={cn(
                              "size-3",
                              check.met ? "opacity-100" : "opacity-40"
                            )}
                          />
                          {check.label}
                        </span>
                      ))}
                    </div>
                  </Field>

                  <div className="space-y-2">
                    <p
                      id="role-label"
                      className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
                    >
                      I am joining as
                    </p>
                    <div
                      role="group"
                      aria-labelledby="role-label"
                      className="grid gap-2.5 sm:grid-cols-2"
                    >
                      <RoleOption
                        value="customer"
                        selected={role === "customer"}
                        onSelect={setRole}
                        icon={Heart}
                        title="A customer"
                        description="Discover venues and trusted wedding professionals."
                        disabled={isBusy}
                      />
                      <RoleOption
                        value="vendor"
                        selected={role === "vendor"}
                        onSelect={setRole}
                        icon={Store}
                        title="A vendor"
                        description="Showcase your services and connect with couples."
                        disabled={isBusy}
                      />
                    </div>
                  </div>

                  {role === "vendor" ? (
                    <div className="space-y-2">
                      <label
                        htmlFor="business-name"
                        className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
                      >
                        Business name
                      </label>
                      <input
                        id="business-name"
                        name="businessName"
                        type="text"
                        autoComplete="organization"
                        placeholder="e.g. Golden Hour Studio"
                        value={businessName}
                        onChange={(event) =>
                          setBusinessName(event.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-border bg-background/70 px-3.5 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15"
                      />
                    </div>
                  ) : null}

                  <div className="space-y-2">
                    <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Profile photo{" "}
                      <span className="font-normal tracking-normal text-muted-foreground/70 normal-case">
                        (optional)
                      </span>
                    </p>

                    <div
                      className={cn(
                        "rounded-2xl border border-dashed bg-muted/25 p-3.5 transition-colors",
                        fieldErrors.image
                          ? "border-destructive/50"
                          : "border-border"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <Avatar className="size-14 border border-gold/25 bg-gold/[0.06]">
                          {previewUrl ? (
                            <AvatarImage
                              src={previewUrl}
                              alt="Selected profile photo"
                            />
                          ) : null}
                          <AvatarFallback className="bg-gold/[0.08] text-sm font-semibold text-gold-strong">
                            {initials || <Camera className="size-5" />}
                          </AvatarFallback>
                        </Avatar>

                        <div className="min-w-0 flex-1">
                          <p className="text-[0.82rem] font-medium text-foreground">
                            Add a face to your profile
                          </p>
                          <p className="mt-1 text-[0.72rem] leading-relaxed text-muted-foreground">
                            JPG, PNG, WebP, or GIF. Maximum 5 MB.
                          </p>

                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isBusy || isUploading}
                              onClick={() => fileInputRef.current?.click()}
                              className="rounded-full border-border/80 bg-background/70"
                            >
                              {isUploading ? (
                                <Loader2 className="animate-spin" />
                              ) : (
                                <Upload className="size-3.5" />
                              )}
                              {isUploading
                                ? "Uploading..."
                                : previewUrl
                                  ? "Replace photo"
                                  : "Choose photo"}
                            </Button>

                            {previewUrl && !isUploading ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={isBusy}
                                onClick={clearImage}
                                className="rounded-full text-muted-foreground"
                              >
                                <X className="size-3.5" />
                                Remove
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={ALLOWED_IMAGE_TYPES.join(",")}
                        className="sr-only"
                        onChange={handleFileChange}
                      />

                      {fieldErrors.image ? (
                        <p className="mt-3 text-xs text-destructive">
                          {fieldErrors.image}
                        </p>
                      ) : null}
                    </div>
                  </div>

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
                    disabled={isBusy || isUploading}
                    className="h-11 w-full rounded-xl bg-gradient-to-r from-gold via-[#c6a46b] to-gold-strong text-[0.72rem] font-semibold tracking-[0.16em] text-[#1b1917] uppercase shadow-[0_18px_38px_-18px_rgba(176,141,87,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-18px_rgba(176,141,87,1)] active:translate-y-0 disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <ArrowRight />
                    )}
                    {isSubmitting ? "Creating account..." : "Create my account"}
                  </Button>

                  <p className="text-center text-[0.68rem] leading-relaxed text-muted-foreground">
                    By creating an account, you agree to WedPlan&apos;s Terms of
                    Service and Privacy Policy.
                  </p>
                </form>

                <p className="mt-5 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    href="/sign-in"
                    className="font-semibold text-gold-strong underline-offset-4 transition-colors hover:text-gold hover:underline"
                  >
                    Sign in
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
