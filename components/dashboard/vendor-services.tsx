"use client"

import * as React from "react"
import Link from "next/link"
import { Dialog } from "@base-ui/react/dialog"
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  Eye,
  ImagePlus,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Store,
  Trash2,
  Upload,
  X,
} from "lucide-react"

import { useToast } from "@/components/ui/toast"
import { apiUrl } from "@/lib/config/api"
import {
  MAX_SERVICE_IMAGES,
  SERVICE_CATEGORIES,
  validateServiceInput,
  type ServiceFieldErrors,
  type ServiceStatus,
} from "@/lib/services"
import type { Service, ServiceListResponse } from "@/lib/types/service"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"
type DetailState = "loading" | "error" | "success"

type EditForm = {
  name: string
  category: string
  description: string
  price: string
  location: string
  images: string[]
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]

const STATUS_LABELS: Record<ServiceStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const STATUS_STYLES: Record<ServiceStatus, string> = {
  pending: "border-gold/45 bg-gold/10 text-gold-strong",
  approved:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/35 bg-destructive/10 text-destructive",
}

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background/70 px-3.5 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/10"

const labelClass =
  "text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"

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

function StatusBadge({ status }: { status: ServiceStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        STATUS_STYLES[status]
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/60">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/5 animate-pulse rounded bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
      </div>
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
      <p className="inline-flex items-center gap-1.5 text-[0.56rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {icon}
        {label}
      </p>
      <p className="mt-1.5 text-sm font-medium break-words text-foreground">
        {value}
      </p>
    </div>
  )
}

export function VendorServices() {
  const { toast } = useToast()

  const [services, setServices] = React.useState<Service[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

  const [detailsTarget, setDetailsTarget] = React.useState<Service | null>(null)
  const [detailsData, setDetailsData] = React.useState<Service | null>(null)
  const [detailsState, setDetailsState] = React.useState<DetailState>("loading")
  const detailsAbort = React.useRef<AbortController | null>(null)

  const [editTarget, setEditTarget] = React.useState<Service | null>(null)
  const [editForm, setEditForm] = React.useState<EditForm>({
    name: "",
    category: "",
    description: "",
    price: "",
    location: "",
    images: [],
  })
  const [editErrors, setEditErrors] = React.useState<ServiceFieldErrors>({})
  const [isSaving, setIsSaving] = React.useState(false)
  const [isUploading, setIsUploading] = React.useState(false)
  const [uploadProgress, setUploadProgress] = React.useState("")
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const [availabilityBusyId, setAvailabilityBusyId] = React.useState<
    string | null
  >(null)

  const loadServices = React.useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(apiUrl("/api/vendor/services"), {
      cache: "no-store",
      signal,
    })

    if (!response.ok) {
      throw new Error("Failed to load services")
    }

    const payload = (await response.json()) as ServiceListResponse
    return payload.services ?? []
  }, [])

  React.useEffect(() => {
    const controller = new AbortController()

    loadServices(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) {
          return
        }

        setServices(items)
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
  }, [loadServices])

  async function retryLoad() {
    setState("loading")

    try {
      setServices(await loadServices())
      setState("success")
    } catch {
      setState("error")
    }
  }

  function replaceService(updated: Service) {
    setServices((current) =>
      current.map((service) => (service.id === updated.id ? updated : service))
    )
  }

  function openDetails(service: Service) {
    detailsAbort.current?.abort()
    const controller = new AbortController()
    detailsAbort.current = controller

    setDetailsTarget(service)
    setDetailsData(null)
    setDetailsState("loading")

    fetch(apiUrl(`/api/vendor/services/${service.id}`), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as {
          service?: Service
          error?: string
        } | null

        if (!response.ok || !payload?.service) {
          throw new Error(
            payload?.error ?? "We could not load this service right now."
          )
        }

        setDetailsData(payload.service)
        setDetailsState("success")
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return
        }

        setDetailsState("error")
      })
  }

  function closeDetails() {
    detailsAbort.current?.abort()
    detailsAbort.current = null
    setDetailsTarget(null)
    setDetailsData(null)
    setDetailsState("loading")
  }

  function openEdit(service: Service) {
    setEditTarget(service)
    setEditErrors({})
    setEditForm({
      name: service.title,
      category: service.category,
      description: service.description,
      price: String(service.price),
      location: service.location,
      images: service.images.length
        ? [...service.images]
        : service.coverImage
          ? [service.coverImage]
          : [],
    })
  }

  function closeEdit() {
    if (isSaving || isUploading) {
      return
    }

    setEditTarget(null)
    setEditErrors({})
  }

  function clearFieldError(field: keyof ServiceFieldErrors) {
    setEditErrors((current) => {
      if (!current[field]) {
        return current
      }

      const next = { ...current }
      delete next[field]
      return next
    })
  }

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""

    if (!files.length || isUploading) {
      return
    }

    const room = MAX_SERVICE_IMAGES - editForm.images.length

    if (room <= 0) {
      toast({
        variant: "error",
        title: "Image limit reached",
        description: `You can upload up to ${MAX_SERVICE_IMAGES} images per service.`,
      })
      return
    }

    const selected = files.slice(0, room)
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

        const response = await fetch(apiUrl("/api/upload"), {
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
      setEditForm((current) => ({
        ...current,
        images: [...current.images, ...uploaded].slice(0, MAX_SERVICE_IMAGES),
      }))
      clearFieldError("images")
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
    setEditForm((current) => ({
      ...current,
      images: current.images.filter((_, i) => i !== index),
    }))
    clearFieldError("images")
  }

  async function handleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editTarget || isSaving) {
      return
    }

    const { errors, value } = validateServiceInput({
      name: editForm.name,
      category: editForm.category,
      description: editForm.description,
      price: editForm.price,
      location: editForm.location,
      images: editForm.images,
    })

    if (!value) {
      setEditErrors(errors)
      toast({
        variant: "error",
        title: "Please check the form",
        description: "A few details need your attention before we save.",
      })
      return
    }

    setIsSaving(true)

    try {
      const response = await fetch(
        apiUrl(`/api/vendor/services/${editTarget.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(value),
        }
      )
      const payload = (await response.json().catch(() => null)) as {
        service?: Service
        error?: string
        errors?: ServiceFieldErrors
      } | null

      if (!response.ok || !payload?.service) {
        const message =
          payload?.error ??
          "We could not update this service. Please try again."
        if (payload?.errors) {
          setEditErrors(payload.errors)
        }
        toast({
          variant: "error",
          title: "Service not updated",
          description: message,
        })
        return
      }

      replaceService(payload.service)
      setEditTarget(null)
      setEditErrors({})
      toast({
        variant: "success",
        title: "Service updated",
        description: "Your changes have been saved.",
      })
    } catch {
      toast({
        variant: "error",
        title: "Service not updated",
        description: "Something went wrong. Please try again.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || isDeleting) {
      return
    }

    const target = deleteTarget
    setIsDeleting(true)

    try {
      const response = await fetch(
        apiUrl(`/api/vendor/services/${target.id}`),
        { method: "DELETE" }
      )
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
      } | null

      if (!response.ok) {
        throw new Error(
          payload?.error ??
            "We could not delete this service. Please try again."
        )
      }

      setServices((current) =>
        current.filter((service) => service.id !== target.id)
      )
      setDeleteTarget(null)
      toast({
        variant: "success",
        title: "Service deleted",
        description: `${target.title} has been removed from your listings.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "Service not deleted",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  async function toggleAvailability(service: Service) {
    if (availabilityBusyId) {
      return
    }

    setAvailabilityBusyId(service.id)

    try {
      const response = await fetch(
        apiUrl(`/api/vendor/services/${service.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !service.isActive }),
        }
      )
      const payload = (await response.json().catch(() => null)) as {
        service?: Service
        error?: string
      } | null

      if (!response.ok || !payload?.service) {
        throw new Error(
          payload?.error ?? "We could not update availability right now."
        )
      }

      replaceService(payload.service)
      toast({
        variant: "success",
        title: payload.service.isActive
          ? "Service is now active"
          : "Service is now inactive",
        description: payload.service.isActive
          ? `${payload.service.title} can appear to customers once approved.`
          : `${payload.service.title} is hidden from customers.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "Availability not updated",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setAvailabilityBusyId(null)
    }
  }

  const detailsData_ = detailsData ?? detailsTarget

  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
            Vendor Portal
          </p>
          <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
            My Services
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Manage your listings, update details, and control what couples can
            book.
          </p>
          {state === "success" ? (
            <p className="mt-3 text-[0.66rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {services.length} {services.length === 1 ? "service" : "services"}
            </p>
          ) : null}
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
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-8 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load your services
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching your listings. Please try again.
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

      {state === "success" && services.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
            <Store className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            No services yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Publish your first wedding service. Submissions stay pending until
            an administrator approves them.
          </p>
          <Link
            href="/dashboard/vendor/add-service"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 text-[0.64rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="size-4" />
            Add New Service
          </Link>
        </div>
      ) : null}

      {state === "success" && services.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => {
            const busy = availabilityBusyId === service.id

            return (
              <article
                key={service.id}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_18px_50px_-42px_rgba(42,38,34,0.45)] transition-colors duration-200 hover:border-gold/40 dark:shadow-[0_20px_60px_-42px_rgba(0,0,0,0.9)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {service.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.coverImage}
                      alt={service.title}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="grid size-full place-items-center bg-muted">
                      <Store className="size-8 text-muted-foreground" />
                    </div>
                  )}

                  <span className="absolute top-3 left-3">
                    <StatusBadge status={service.status} />
                  </span>

                  <span
                    className={cn(
                      "absolute top-3 right-3 rounded-full border px-2.5 py-1 text-[0.56rem] font-semibold tracking-[0.14em] uppercase backdrop-blur-sm",
                      service.isActive
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "border-border bg-background/80 text-muted-foreground"
                    )}
                  >
                    {service.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="font-heading text-lg leading-tight font-semibold tracking-tight text-foreground">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      {service.location}
                    </p>
                    <p className="mt-1 text-[0.62rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
                      {service.category}
                    </p>
                    <p className="mt-2 font-numeric text-sm font-semibold text-foreground tabular-nums">
                      {formatPrice(service.price)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5">
                    <span className="text-[0.6rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Availability
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-foreground">
                        {service.isActive ? "Active" : "Inactive"}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={service.isActive}
                        aria-label={`${service.isActive ? "Deactivate" : "Activate"} ${service.title}`}
                        disabled={availabilityBusyId !== null}
                        onClick={() => void toggleAvailability(service)}
                        className={cn(
                          "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
                          service.isActive
                            ? "border-emerald-600/40 bg-emerald-500"
                            : "border-border bg-muted-foreground/30"
                        )}
                      >
                        <span
                          className={cn(
                            "absolute top-0.5 size-4.5 rounded-full bg-white shadow transition-all duration-200",
                            service.isActive ? "left-[1.4rem]" : "left-0.5"
                          )}
                        />
                      </button>
                      {busy ? (
                        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openDetails(service)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-3 text-[0.6rem] font-semibold tracking-[0.12em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Eye className="size-3.5" />
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(service)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-gold/45 bg-gold/10 px-3 text-[0.6rem] font-semibold tracking-[0.12em] text-gold-strong uppercase transition-colors duration-200 outline-none hover:bg-gold/20 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Pencil className="size-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(service)}
                      aria-label={`Delete ${service.title}`}
                      className="grid size-10 shrink-0 place-items-center rounded-xl border border-destructive/35 bg-destructive/5 text-destructive transition-colors duration-200 outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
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
                  {detailsData_?.title ?? "Service details"}
                </Dialog.Title>
                <Dialog.Description className="mt-1.5 text-sm text-muted-foreground">
                  The information customers see once this service is approved
                  and active.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close service details"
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
                <p className="text-sm text-destructive">
                  We could not load this service right now.
                </p>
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

            {detailsState === "success" && detailsData ? (
              <div className="mt-5 space-y-5">
                <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border/70 bg-muted">
                  {detailsData.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={detailsData.coverImage}
                      alt={detailsData.title}
                      className="size-full object-cover"
                    />
                  ) : (
                    <span className="grid size-full place-items-center text-muted-foreground">
                      <Store className="size-7" />
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={detailsData.status} />
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
                      detailsData.isActive
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-border bg-muted text-muted-foreground"
                    )}
                  >
                    {detailsData.isActive ? "Active" : "Inactive"}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
                    {detailsData.category}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={<MapPin className="size-3.5" />}
                    label="Location"
                    value={detailsData.location}
                  />
                  <InfoItem
                    icon={<Store className="size-3.5" />}
                    label="Starting Price"
                    value={formatPrice(detailsData.price)}
                  />
                  <InfoItem
                    icon={<CalendarDays className="size-3.5" />}
                    label="Submitted"
                    value={formatDate(detailsData.createdAt)}
                  />
                  <InfoItem
                    icon={<CalendarDays className="size-3.5" />}
                    label="Last Updated"
                    value={formatDate(detailsData.updatedAt)}
                  />
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <p className={labelClass}>Description</p>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {detailsData.description}
                  </p>
                </div>

                <div className="flex flex-col-reverse justify-end gap-2 border-t border-border/70 pt-4 sm:flex-row">
                  <Dialog.Close className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    Close
                  </Dialog.Close>
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailsData
                      closeDetails()
                      openEdit(target)
                    }}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Pencil className="size-3.5" />
                    Edit Service
                  </button>
                </div>
              </div>
            ) : null}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            closeEdit()
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="font-display text-2xl leading-tight font-semibold tracking-tight text-foreground">
                  Edit service
                </Dialog.Title>
                <Dialog.Description className="mt-1.5 text-sm text-muted-foreground">
                  Save your latest details. Approval status stays with the
                  admin.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close edit service"
                disabled={isSaving || isUploading}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none disabled:opacity-50"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            <form
              onSubmit={handleEditSubmit}
              noValidate
              className="mt-5 space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className={labelClass} htmlFor="edit-name">
                    Service name
                  </label>
                  <input
                    id="edit-name"
                    type="text"
                    value={editForm.name}
                    disabled={isSaving || isUploading}
                    aria-invalid={Boolean(editErrors.name)}
                    onChange={(event) => {
                      setEditForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                      clearFieldError("name")
                    }}
                    className={inputClass}
                  />
                  {editErrors.name ? (
                    <p className="text-xs text-destructive">
                      {editErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className={labelClass} htmlFor="edit-category">
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id="edit-category"
                      value={editForm.category}
                      disabled={isSaving || isUploading}
                      aria-invalid={Boolean(editErrors.category)}
                      onChange={(event) => {
                        setEditForm((current) => ({
                          ...current,
                          category: event.target.value,
                        }))
                        clearFieldError("category")
                      }}
                      className={cn(inputClass, "appearance-none pr-10")}
                    >
                      <option value="">Select a category</option>
                      {SERVICE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  {editErrors.category ? (
                    <p className="text-xs text-destructive">
                      {editErrors.category}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className={labelClass} htmlFor="edit-price">
                    Starting price (USD)
                  </label>
                  <input
                    id="edit-price"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={editForm.price}
                    disabled={isSaving || isUploading}
                    aria-invalid={Boolean(editErrors.price)}
                    onChange={(event) => {
                      setEditForm((current) => ({
                        ...current,
                        price: event.target.value,
                      }))
                      clearFieldError("price")
                    }}
                    className={inputClass}
                  />
                  {editErrors.price ? (
                    <p className="text-xs text-destructive">
                      {editErrors.price}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <label className={labelClass} htmlFor="edit-location">
                    Location / coverage
                  </label>
                  <input
                    id="edit-location"
                    type="text"
                    value={editForm.location}
                    disabled={isSaving || isUploading}
                    aria-invalid={Boolean(editErrors.location)}
                    onChange={(event) => {
                      setEditForm((current) => ({
                        ...current,
                        location: event.target.value,
                      }))
                      clearFieldError("location")
                    }}
                    className={inputClass}
                  />
                  {editErrors.location ? (
                    <p className="text-xs text-destructive">
                      {editErrors.location}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <label className={labelClass} htmlFor="edit-description">
                  Description
                </label>
                <textarea
                  id="edit-description"
                  rows={4}
                  value={editForm.description}
                  disabled={isSaving || isUploading}
                  aria-invalid={Boolean(editErrors.description)}
                  onChange={(event) => {
                    setEditForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                    clearFieldError("description")
                  }}
                  className={cn(inputClass, "h-auto py-3 leading-relaxed")}
                />
                {editErrors.description ? (
                  <p className="text-xs text-destructive">
                    {editErrors.description}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className={labelClass}>Service images</p>
                  <span className="text-[0.62rem] text-muted-foreground">
                    {editForm.images.length}/{MAX_SERVICE_IMAGES}
                  </span>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border border-dashed bg-muted/20 p-3.5",
                    editErrors.images
                      ? "border-destructive/50"
                      : "border-border"
                  )}
                >
                  {editForm.images.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2.5">
                      {editForm.images.map((url, index) => (
                        <div
                          key={`${url}-${index}`}
                          className="group relative aspect-[4/3] overflow-hidden rounded-lg border border-border/70 bg-muted"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Service image ${index + 1}`}
                            className="size-full object-cover"
                          />
                          {index === 0 ? (
                            <span className="absolute top-1.5 left-1.5 rounded-full bg-black/65 px-1.5 py-0.5 text-[0.5rem] font-semibold tracking-[0.1em] text-white uppercase">
                              Cover
                            </span>
                          ) : null}
                          <button
                            type="button"
                            aria-label={`Remove image ${index + 1}`}
                            disabled={isSaving || isUploading}
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/65 text-white transition-colors hover:bg-destructive focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none disabled:opacity-50"
                          >
                            <X className="size-3" />
                          </button>
                        </div>
                      ))}

                      {editForm.images.length < MAX_SERVICE_IMAGES ? (
                        <button
                          type="button"
                          disabled={isSaving || isUploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed border-border bg-background/60 text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span className="flex flex-col items-center gap-1 text-[0.62rem] font-medium">
                            {isUploading ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <ImagePlus className="size-4" />
                            )}
                            {isUploading
                              ? uploadProgress || "Uploading…"
                              : "Add"}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isSaving || isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center gap-2 py-4 text-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none disabled:opacity-50"
                    >
                      {isUploading ? (
                        <Loader2 className="size-5 animate-spin" />
                      ) : (
                        <Upload className="size-5" />
                      )}
                      <span className="text-xs font-medium">
                        {isUploading
                          ? uploadProgress || "Uploading…"
                          : "Upload at least one image"}
                      </span>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_IMAGE_TYPES.join(",")}
                    multiple
                    className="sr-only"
                    onChange={handleImageUpload}
                  />
                </div>

                {editErrors.images ? (
                  <p className="text-xs text-destructive">
                    {editErrors.images}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-gold/25 bg-gold/[0.06] px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                {editTarget?.status === "rejected" ? (
                  <>
                    This service was{" "}
                    <span className="font-semibold text-foreground">
                      rejected
                    </span>
                    . Your edits will not change that status or make it public —
                    only an admin can approve it.
                  </>
                ) : (
                  <>
                    Approval status is controlled by WedPlan admins and will not
                    change when you edit this service.
                  </>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={isSaving || isUploading}
                  onClick={closeEdit}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 text-[0.62rem] font-semibold tracking-[0.14em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSaving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Pencil className="size-3.5" />
                  )}
                  {isSaving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteTarget(null)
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
                  Delete this service?
                </Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {deleteTarget?.title}
                  </span>{" "}
                  will be permanently removed, including its images and approval
                  history. This cannot be undone.
                </Dialog.Description>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close
                disabled={isDeleting}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
              >
                Keep service
              </Dialog.Close>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isDeleting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-destructive px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors duration-200 outline-none hover:bg-destructive/90 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDeleting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Trash2 className="size-4" />
                )}
                {isDeleting ? "Deleting..." : "Yes, delete service"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
