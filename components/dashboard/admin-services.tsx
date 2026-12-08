"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  AlertTriangle,
  BadgeCheck,
  Ban,
  CalendarDays,
  Eye,
  Inbox,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  Store,
  Trash2,
  X,
} from "lucide-react"

import { AdminPageHeader } from "@/components/dashboard/admin-page-header"
import { useToast } from "@/components/ui/toast"
import { apiUrl } from "@/lib/config/api"
import type { Service } from "@/lib/types/service"
import { type ServiceStatus } from "@/lib/services"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"
type DetailState = "loading" | "error" | "success"
type StatusFilter = "all" | ServiceStatus

type AdminServiceListResponse = {
  services?: Service[]
  totalServices?: number
  currentPage?: number
  totalPages?: number
}

type AdminServiceResponse = {
  service?: Service
  success?: boolean
  message?: string
}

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

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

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

function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card/60">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/5 animate-pulse rounded bg-muted" />
        <div className="h-3 w-2/5 animate-pulse rounded bg-muted" />
        <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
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

export function AdminServices({
  initialStatus = "all",
}: {
  initialStatus?: StatusFilter
}) {
  const { toast } = useToast()

  const [services, setServices] = React.useState<Service[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [statusFilter, setStatusFilter] =
    React.useState<StatusFilter>(initialStatus)

  const [detailsTarget, setDetailsTarget] = React.useState<Service | null>(null)
  const [detailsData, setDetailsData] = React.useState<Service | null>(null)
  const [detailsState, setDetailsState] = React.useState<DetailState>("loading")
  const detailsAbort = React.useRef<AbortController | null>(null)

  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)

  const [actionBusyId, setActionBusyId] = React.useState<string | null>(null)

  const loadServices = React.useCallback(
    async (signal?: AbortSignal): Promise<Service[]> => {
      const params = new URLSearchParams()
      const trimmed = debouncedSearch.trim()

      if (trimmed) {
        params.set("search", trimmed)
      }

      if (statusFilter !== "all") {
        params.set("status", statusFilter)
      }

      params.set("limit", "100")

      const query = params.toString()
      const response = await fetch(
        apiUrl(`/api/admin/services${query ? `?${query}` : ""}`),
        {
          cache: "no-store",
          signal,
        }
      )

      if (!response.ok) {
        throw new Error("Failed to load services")
      }

      const payload = (await response
        .json()
        .catch(() => null)) as AdminServiceListResponse | null

      return payload?.services ?? []
    },
    [debouncedSearch, statusFilter]
  )

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 300)

    return () => {
      clearTimeout(timer)
    }
  }, [search])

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

  function openDetails(service: Service) {
    detailsAbort.current?.abort()
    const controller = new AbortController()
    detailsAbort.current = controller

    setDetailsTarget(service)
    setDetailsData(null)
    setDetailsState("loading")

    fetch(apiUrl(`/api/admin/services/${service.id}`), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as
          (AdminServiceResponse & { error?: string }) | null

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

  async function handleReview(
    service: Service,
    status: "approved" | "rejected"
  ) {
    setActionBusyId(service.id)

    try {
      const response = await fetch(
        apiUrl(`/api/admin/services/${service.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "review", status }),
        }
      )

      const payload = (await response.json().catch(() => null)) as
        (AdminServiceResponse & { error?: string }) | null

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.error ??
            "We could not update this service. Please try again."
        )
      }

      setServices(await loadServices())
      setState("success")

      if (detailsTarget?.id === service.id) {
        closeDetails()
      }

      toast({
        variant: "success",
        title: status === "approved" ? "Service approved" : "Service rejected",
        description:
          status === "approved"
            ? `${service.title} will become available to customers once it is activated.`
            : `${service.title} was rejected and will not be listed.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "Service not updated",
        description:
          error instanceof Error
            ? error.message
            : "We could not update this service. Please try again.",
      })
    } finally {
      setActionBusyId(null)
    }
  }

  async function handleToggleStatus(service: Service, isActive: boolean) {
    setActionBusyId(service.id)

    try {
      const response = await fetch(
        apiUrl(`/api/admin/services/${service.id}`),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "status", isActive }),
        }
      )

      const payload = (await response.json().catch(() => null)) as
        (AdminServiceResponse & { error?: string }) | null

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.error ??
            "We could not update this service. Please try again."
        )
      }

      setServices(await loadServices())

      toast({
        variant: "success",
        title: isActive ? "Service activated" : "Service deactivated",
        description: isActive
          ? `${service.title} is now live for customers.`
          : `${service.title} is hidden from customers.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "Service status not updated",
        description:
          error instanceof Error
            ? error.message
            : "We could not update this service. Please try again.",
      })
    } finally {
      setActionBusyId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || isDeleting) {
      return
    }

    const target = deleteTarget
    setIsDeleting(true)

    try {
      const response = await fetch(apiUrl(`/api/admin/services/${target.id}`), {
        method: "DELETE",
      })

      const payload = (await response.json().catch(() => null)) as
        (AdminServiceResponse & { error?: string }) | null

      if (!response.ok || !payload?.success) {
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
        description: `${target.title} has been removed from the marketplace.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "Service not deleted",
        description:
          error instanceof Error
            ? error.message
            : "We could not delete this service. Please try again.",
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const detailsData_ = detailsData ?? detailsTarget

  return (
    <section>
      <AdminPageHeader
        title="Manage Services"
        description="Review and moderate wedding services submitted by vendors."
        meta={
          state === "success"
            ? `${services.length} ${services.length === 1 ? "service" : "services"}`
            : undefined
        }
      />

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, vendor, or location"
            className="h-11 w-full rounded-xl border border-border bg-background/70 pr-4 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((item) => {
            const active = statusFilter === item.value

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[0.6rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-gold/50 bg-gold/10 text-gold-strong"
                    : "border-border bg-background/60 text-muted-foreground hover:border-gold/40 hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {state === "loading" ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <ServiceCardSkeleton />
          <ServiceCardSkeleton />
          <ServiceCardSkeleton />
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-8 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load services
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching the service list. Please try
            again.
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
            <Inbox className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            No services found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try a different search term or status filter to find the submission
            you are looking for.
          </p>
        </div>
      ) : null}

      {state === "success" && services.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => {
            const busy = actionBusyId === service.id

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

                  {service.status === "approved" ? (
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
                  ) : null}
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
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {service.vendorName || "Unknown vendor"}
                      {service.vendorEmail ? ` · ${service.vendorEmail}` : ""}
                    </p>
                  </div>

                  {service.status === "approved" ? (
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
                          disabled={actionBusyId !== null}
                          onClick={() =>
                            void handleToggleStatus(service, !service.isActive)
                          }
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
                  ) : null}

                  {service.status === "pending" ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleReview(service, "approved")}
                        disabled={actionBusyId !== null}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 text-[0.6rem] font-semibold tracking-[0.12em] text-emerald-700 uppercase transition-colors duration-200 outline-none hover:bg-emerald-500/20 focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 dark:text-emerald-300"
                      >
                        {busy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <BadgeCheck className="size-3.5" />
                        )}
                        {busy ? "Working..." : "Approve"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleReview(service, "rejected")}
                        disabled={actionBusyId !== null}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-destructive/40 bg-destructive/5 px-3 text-[0.6rem] font-semibold tracking-[0.12em] text-destructive uppercase transition-colors duration-200 outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {busy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Ban className="size-3.5" />
                        )}
                        {busy ? "Working..." : "Reject"}
                      </button>
                    </div>
                  ) : null}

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
                  Review the submission before deciding whether to approve it.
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
                    className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
                  <InfoItem
                    icon={<Store className="size-3.5" />}
                    label="Vendor"
                    value={`${detailsData.vendorName || "Unknown vendor"}${
                      detailsData.vendorEmail
                        ? ` (${detailsData.vendorEmail})`
                        : ""
                    }`}
                  />
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/60 p-4">
                  <p className={labelClass}>Description</p>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                    {detailsData.description}
                  </p>
                </div>

                <div className="flex justify-end border-t border-border/70 pt-4">
                  <Dialog.Close className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    Close
                  </Dialog.Close>
                </div>
              </div>
            ) : null}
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
