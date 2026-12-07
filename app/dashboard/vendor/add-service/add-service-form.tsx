"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertCircle,
  ChevronDown,
  ImagePlus,
  Info,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { FREE_SERVICE_LIMIT, type VendorPlan } from "@/lib/plans"
import {
  MAX_SERVICE_IMAGES,
  SERVICE_CATEGORIES,
  validateServiceInput,
  type ServiceFieldErrors,
} from "@/lib/services"
import { cn } from "@/lib/utils"

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background/70 px-3.5 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/10"

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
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
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

export function AddServiceForm({
  plan,
  activeCount,
}: {
  plan: VendorPlan
  activeCount: number
}) {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = React.useState("")
  const [category, setCategory] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [price, setPrice] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [images, setImages] = React.useState<string[]>([])
  const [isUploading, setIsUploading] = React.useState(false)
  const [uploadProgress, setUploadProgress] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState("")
  const [fieldErrors, setFieldErrors] = React.useState<ServiceFieldErrors>({})

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const isBusy = isSubmitting || isUploading
  const remaining = Math.max(0, FREE_SERVICE_LIMIT - activeCount)
  const limitReached = plan === "free" && remaining === 0

  function clearFieldError(name: keyof ServiceFieldErrors) {
    setFieldErrors((current) => {
      if (!current[name]) {
        return current
      }

      const next = { ...current }
      delete next[name]
      return next
    })
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""

    if (!files.length || isUploading) {
      return
    }

    const room = MAX_SERVICE_IMAGES - images.length

    if (room <= 0) {
      toast({
        variant: "error",
        title: "Image limit reached",
        description: `You can upload up to ${MAX_SERVICE_IMAGES} images per service.`,
      })
      return
    }

    const selected = files.slice(0, room)

    if (files.length > room) {
      toast({
        variant: "info",
        title: "Some files were skipped",
        description: `You can add ${room} more image${room === 1 ? "" : "s"}.`,
      })
    }

    setIsUploading(true)
    const uploaded: string[] = []
    let failed = 0

    for (let index = 0; index < selected.length; index += 1) {
      const file = selected[index]
      setUploadProgress(`Uploading ${index + 1} of ${selected.length}…`)

      if (
        !ALLOWED_IMAGE_TYPES.includes(file.type) ||
        file.size > MAX_IMAGE_BYTES
      ) {
        failed += 1
        continue
      }

      try {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        })
        const payload = (await response.json().catch(() => null)) as {
          url?: string
          error?: string
        } | null

        if (!response.ok || !payload?.url) {
          throw new Error(payload?.error || "Upload failed")
        }

        uploaded.push(payload.url)
      } catch {
        failed += 1
      }
    }

    if (uploaded.length > 0) {
      setImages((current) =>
        [...current, ...uploaded].slice(0, MAX_SERVICE_IMAGES)
      )
      clearFieldError("images")
      toast({
        variant: "success",
        title: `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded`,
        description: "The first image will be used as the cover.",
      })
    }

    if (failed > 0) {
      toast({
        variant: "error",
        title: "Some images could not be uploaded",
        description:
          "Use JPG, PNG, WebP, or GIF files under 5 MB and try again.",
      })
    }

    setIsUploading(false)
    setUploadProgress("")
  }

  function removeImage(index: number) {
    setImages((current) => current.filter((_, i) => i !== index))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    if (limitReached) {
      toast({
        variant: "error",
        title: "Free plan limit reached",
        description: `Upgrade to premium to publish more than ${FREE_SERVICE_LIMIT} active services.`,
      })
      router.push("/dashboard/vendor/subscription")
      return
    }

    const { errors, value } = validateServiceInput({
      name,
      category,
      description,
      price,
      location,
      images,
    })

    if (!value) {
      setFieldErrors(errors)
      toast({
        variant: "error",
        title: "Please check the form",
        description: "A few details need your attention before we continue.",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      })
      const payload = (await response.json().catch(() => null)) as {
        error?: string
        errors?: ServiceFieldErrors
      } | null

      if (!response.ok) {
        const message =
          payload?.error ||
          "We could not submit your service. Please try again."
        if (payload?.errors) {
          setFieldErrors(payload.errors)
        }
        setFormError(message)
        toast({
          variant: "error",
          title: "Submission failed",
          description: message,
        })
        return
      }

      setName("")
      setCategory("")
      setDescription("")
      setPrice("")
      setLocation("")
      setImages([])
      setFieldErrors({})
      toast({
        variant: "success",
        title: "Service submitted for review",
        description: "Your service is pending approval by an administrator.",
      })
      router.refresh()
    } catch {
      const message =
        "Something went wrong while submitting your service. Please try again."
      setFormError(message)
      toast({
        variant: "error",
        title: "Submission failed",
        description: message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-3xl border border-border/70 bg-card/80 p-5 shadow-[0_18px_50px_-36px_rgba(42,38,34,0.4)] sm:p-7 dark:shadow-[0_22px_60px_-36px_rgba(0,0,0,0.8)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Service Details
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Provide clear pricing, location coverage, and high-resolution
            photographs.
          </p>
        </div>
        <span
          className={cn(
            "rounded-full border px-3 py-1 text-[0.6rem] font-semibold tracking-[0.18em] uppercase",
            plan === "premium"
              ? "border-gold/50 bg-gold/15 text-gold-strong"
              : "border-border bg-muted/60 text-muted-foreground"
          )}
        >
          {plan === "premium" ? "Premium" : "Free plan"}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="service-name"
            label="Service name"
            error={fieldErrors.name}
          >
            <input
              id="service-name"
              name="name"
              type="text"
              autoComplete="off"
              placeholder="e.g. Golden Hour Wedding Photography"
              value={name}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={
                fieldErrors.name ? "service-name-error" : undefined
              }
              onChange={(event) => {
                setName(event.target.value)
                clearFieldError("name")
              }}
              className={inputClass}
            />
          </Field>

          <Field
            id="service-category"
            label="Service category"
            error={fieldErrors.category}
          >
            <div className="relative">
              <select
                id="service-category"
                name="category"
                value={category}
                disabled={isBusy}
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={
                  fieldErrors.category ? "service-category-error" : undefined
                }
                onChange={(event) => {
                  setCategory(event.target.value)
                  clearFieldError("category")
                }}
                className={cn(inputClass, "appearance-none pr-10")}
              >
                <option value="">Select a category</option>
                {SERVICE_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </Field>

          <Field
            id="service-price"
            label="Starting price (USD)"
            error={fieldErrors.price}
          >
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <input
                id="service-price"
                name="price"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="1500"
                value={price}
                disabled={isBusy}
                aria-invalid={Boolean(fieldErrors.price)}
                aria-describedby={
                  fieldErrors.price ? "service-price-error" : undefined
                }
                onChange={(event) => {
                  setPrice(event.target.value)
                  clearFieldError("price")
                }}
                className={cn(inputClass, "pl-7")}
              />
            </div>
          </Field>

          <Field
            id="service-location"
            label="Location / coverage area"
            error={fieldErrors.location}
          >
            <input
              id="service-location"
              name="location"
              type="text"
              autoComplete="off"
              placeholder="e.g. Dhaka & nearby districts"
              value={location}
              disabled={isBusy}
              aria-invalid={Boolean(fieldErrors.location)}
              aria-describedby={
                fieldErrors.location ? "service-location-error" : undefined
              }
              onChange={(event) => {
                setLocation(event.target.value)
                clearFieldError("location")
              }}
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          id="service-description"
          label="Service description"
          error={fieldErrors.description}
          hint="Minimum 20 characters."
        >
          <textarea
            id="service-description"
            name="description"
            rows={5}
            placeholder="Describe what is included, your style, and what couples can expect."
            value={description}
            disabled={isBusy}
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "service-description-error" : undefined
            }
            onChange={(event) => {
              setDescription(event.target.value)
              clearFieldError("description")
            }}
            className={cn(
              inputClass,
              "h-auto min-h-[120px] py-3 leading-relaxed"
            )}
          />
        </Field>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Service images
            </p>
            <span className="text-[0.65rem] text-muted-foreground">
              {images.length}/{MAX_SERVICE_IMAGES}
            </span>
          </div>

          <div
            className={cn(
              "rounded-2xl border border-dashed bg-muted/20 p-4 transition-colors",
              fieldErrors.images ? "border-destructive/50" : "border-border"
            )}
          >
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((url, index) => (
                  <div
                    key={`${url}-${index}`}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border/70 bg-muted"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Service image ${index + 1}`}
                      className="size-full object-cover"
                    />
                    <span className="absolute top-2 left-2 rounded-full bg-black/65 px-2 py-0.5 text-[0.55rem] font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-sm">
                      {index === 0 ? "Cover" : `Image ${index + 1}`}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove image ${index + 1}`}
                      disabled={isBusy}
                      onClick={() => removeImage(index)}
                      className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/65 text-white transition-colors hover:bg-destructive focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none disabled:opacity-50"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))}

                {images.length < MAX_SERVICE_IMAGES ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed border-border bg-background/60 text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="flex flex-col items-center gap-1.5 text-xs font-medium">
                      {isUploading ? (
                        <Loader2 className="size-5 animate-spin" />
                      ) : (
                        <ImagePlus className="size-5" />
                      )}
                      {isUploading
                        ? uploadProgress || "Uploading…"
                        : "Add more"}
                    </span>
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
                <span className="grid size-12 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
                  {isUploading ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-5" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {isUploading
                      ? uploadProgress || "Uploading…"
                      : "Select image files"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    JPG, PNG, WebP, or GIF up to 5 MB each. First image is used
                    as the cover.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border-border/80 bg-background/70"
                >
                  {isUploading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Upload className="size-3.5" />
                  )}
                  {isUploading ? "Uploading…" : "Choose images"}
                </Button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              multiple
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>

          {fieldErrors.images ? (
            <p className="text-xs text-destructive">{fieldErrors.images}</p>
          ) : null}
        </div>

        <div
          className={cn(
            "flex items-start gap-3 rounded-2xl border p-3.5",
            limitReached
              ? "border-destructive/30 bg-destructive/5"
              : "border-gold/25 bg-gold/[0.06]"
          )}
        >
          <Info
            className={cn(
              "mt-0.5 size-4 shrink-0",
              limitReached ? "text-destructive" : "text-gold-strong"
            )}
          />
          <div className="min-w-0 text-sm">
            {plan === "free" ? (
              <>
                <p className="font-medium text-foreground">
                  Free plan · {activeCount} of {FREE_SERVICE_LIMIT} active
                  services used
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {limitReached
                    ? "You have reached the free plan limit. Upgrade to premium to publish unlimited services."
                    : `You can publish ${remaining} more active service${
                        remaining === 1 ? "" : "s"
                      } on the free plan.`}
                </p>
                {limitReached ? (
                  <Link
                    href="/dashboard/vendor/subscription"
                    className="mt-2 inline-flex text-xs font-semibold text-gold-strong underline-offset-4 hover:underline"
                  >
                    View plans
                  </Link>
                ) : null}
              </>
            ) : (
              <>
                <p className="font-medium text-foreground">
                  Premium plan · unlimited services
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Publish as many active services as you like.
                </p>
              </>
            )}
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

        <div className="space-y-2">
          <Button
            type="submit"
            disabled={isBusy}
            className="h-11 w-full rounded-xl bg-gradient-to-r from-gold via-[#c6a46b] to-gold-strong text-[0.72rem] font-semibold tracking-[0.16em] text-[#1b1917] uppercase shadow-[0_18px_38px_-18px_rgba(176,141,87,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-18px_rgba(176,141,87,1)] active:translate-y-0 disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {isSubmitting ? "Submitting service..." : "Submit for Review"}
          </Button>
          <p className="text-center text-[0.7rem] text-muted-foreground">
            New services start as{" "}
            <span className="font-medium text-foreground">Pending</span> until
            an administrator approves them.
          </p>
        </div>
      </form>
    </section>
  )
}
