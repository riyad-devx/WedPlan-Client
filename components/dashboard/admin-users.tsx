"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  AlertTriangle,
  Ban,
  Check,
  Copy,
  Crown,
  Eye,
  Inbox,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  X,
} from "lucide-react"

import { AdminPageHeader } from "@/components/dashboard/admin-page-header"
import { useToast } from "@/components/ui/toast"
import { apiUrl } from "@/lib/config/api"
import {
  type UserListResponse,
  type UserRecord,
  type UserStatus,
} from "@/lib/types/user"
import type { AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

type LoadState = "loading" | "error" | "success"
type RoleFilter = "all" | AppRole

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "customer", label: "Customers" },
  { value: "vendor", label: "Vendors" },
  { value: "admin", label: "Admins" },
]

const ROLE_LABELS: Record<AppRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

const ROLE_STYLES: Record<AppRole, string> = {
  customer:
    "border-border bg-muted/60 text-muted-foreground dark:border-input dark:bg-input/30",
  vendor:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  admin: "border-gold/45 bg-gold/10 text-gold-strong",
}

function statusStyles(status: UserStatus): string {
  if (status === "blocked") {
    return "border-destructive/35 bg-destructive/10 text-destructive"
  }

  return "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
}

const statusLabels: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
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

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return "?"
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function UserAvatar({
  user,
  className,
}: {
  user: UserRecord
  className?: string
}) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted text-[0.62rem] font-semibold text-muted-foreground",
        className
      )}
    >
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image}
          alt=""
          className="size-full object-cover"
          loading="lazy"
        />
      ) : (
        initialsOf(user.name ?? user.email ?? "")
      )}
    </span>
  )
}

function UserStatusBadge({ status }: { status: UserStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        statusStyles(status)
      )}
    >
      {statusLabels[status]}
    </span>
  )
}

function UserRoleBadge({ role }: { role: AppRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        ROLE_STYLES[role]
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  )
}

function UserPlanBadge({ plan }: { plan?: string | null }) {
  const isPremium = plan === "premium"
  const isFree = plan === "free"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        isPremium
          ? "border-gold/45 bg-gold/10 text-gold-strong"
          : "border-border bg-muted/60 text-muted-foreground dark:border-input dark:bg-input/30"
      )}
    >
      {isPremium ? <Crown className="size-3" /> : null}
      {isPremium ? "Premium" : isFree ? "Free" : "Not set"}
    </span>
  )
}

function UserCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="size-11 animate-pulse rounded-full bg-muted" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
          <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted sm:w-28" />
      </div>
    </div>
  )
}

export function AdminUsers({
  currentUserId,
}: {
  currentUserId: string | null
}) {
  const { toast } = useToast()

  const [users, setUsers] = React.useState<UserRecord[]>([])
  const [state, setState] = React.useState<LoadState>("loading")
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>("all")

  const [detailsTarget, setDetailsTarget] = React.useState<UserRecord | null>(
    null
  )
  const [detailsUser, setDetailsUser] = React.useState<UserRecord | null>(null)
  const [detailsState, setDetailsState] = React.useState<LoadState>("loading")
  const [detailsError, setDetailsError] = React.useState("")
  const [isIdCopied, setIsIdCopied] = React.useState(false)
  const detailsAbort = React.useRef<AbortController | null>(null)
  const copyTimer = React.useRef<number | null>(null)
  const [actionTarget, setActionTarget] = React.useState<UserRecord | null>(
    null
  )
  const [isUpdating, setIsUpdating] = React.useState(false)

  const loadUsers = React.useCallback(
    async (signal?: AbortSignal): Promise<UserRecord[]> => {
      const params = new URLSearchParams()
      const trimmed = debouncedSearch.trim()

      if (trimmed) {
        params.set("search", trimmed)
      }

      if (roleFilter !== "all") {
        params.set("role", roleFilter)
      }

      const query = params.toString()
      const response = await fetch(
        apiUrl(`/api/admin/users${query ? `?${query}` : ""}`),
        {
          cache: "no-store",
          signal,
        }
      )

      if (!response.ok) {
        throw new Error("Failed to load users")
      }

      const payload = (await response.json()) as UserListResponse
      return payload.users ?? []
    },
    [debouncedSearch, roleFilter]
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

    loadUsers(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) {
          return
        }

        setUsers(items)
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
  }, [loadUsers])

  async function retryLoad() {
    setState("loading")

    try {
      setUsers(await loadUsers())
      setState("success")
    } catch {
      setState("error")
    }
  }

  React.useEffect(() => {
    return () => {
      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current)
      }
    }
  }, [])

  function openDetails(user: UserRecord) {
    detailsAbort.current?.abort()
    const controller = new AbortController()
    detailsAbort.current = controller

    setDetailsTarget(user)
    setDetailsUser(null)
    setDetailsState("loading")
    setDetailsError("")
    setIsIdCopied(false)

    fetch(apiUrl(`/api/admin/users/${encodeURIComponent(user.id)}`), {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as {
          user?: UserRecord
          error?: string
          message?: string
        } | null

        if (!response.ok || !payload?.user) {
          throw new Error(
            payload?.error ??
              payload?.message ??
              "We could not load this account. Please try again."
          )
        }

        return payload.user
      })
      .then((record) => {
        if (controller.signal.aborted) {
          return
        }

        setDetailsUser(record)
        setDetailsState("success")
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setDetailsError(
          error instanceof Error
            ? error.message
            : "We could not load this account. Please try again."
        )
        setDetailsState("error")
      })
  }

  function closeDetails() {
    detailsAbort.current?.abort()
    detailsAbort.current = null

    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current)
      copyTimer.current = null
    }

    setDetailsTarget(null)
    setDetailsUser(null)
    setDetailsState("loading")
    setDetailsError("")
    setIsIdCopied(false)
  }

  async function copyAccountId(id: string) {
    try {
      await navigator.clipboard.writeText(id)
      setIsIdCopied(true)

      if (copyTimer.current !== null) {
        window.clearTimeout(copyTimer.current)
      }

      copyTimer.current = window.setTimeout(() => {
        setIsIdCopied(false)
        copyTimer.current = null
      }, 2000)
    } catch {
      toast({
        variant: "error",
        title: "Could not copy",
        description: "Copy the account ID manually from the field.",
      })
    }
  }

  async function toggleBlock(user: UserRecord) {
    const action = user.isBlocked ? "unblock" : "block"
    setIsUpdating(true)

    try {
      const response = await fetch(apiUrl(`/api/admin/users/${user.id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean
        message?: string
        error?: string
      } | null

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message ??
            payload?.error ??
            "We could not update this user. Please try again."
        )
      }

      setUsers(await loadUsers())
      setState("success")
      setActionTarget(null)
      closeDetails()

      toast({
        variant: "success",
        title: action === "block" ? "User blocked" : "User unblocked",
        description: `${user.name ?? user.email ?? "This user"} was ${
          action === "block" ? "blocked" : "unblocked"
        }.`,
      })
    } catch (error) {
      toast({
        variant: "error",
        title: "User not updated",
        description:
          error instanceof Error
            ? error.message
            : "We could not update this user. Please try again.",
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const counts = React.useMemo(() => {
    const base: Record<string, number> = {
      all: users.length,
      customer: 0,
      vendor: 0,
      admin: 0,
    }

    for (const user of users) {
      base[user.role] += 1
    }

    return base
  }, [users])

  const visibleUsers = React.useMemo(() => {
    if (roleFilter === "all") {
      return users
    }

    return users.filter((user) => user.role === roleFilter)
  }, [users, roleFilter])

  const detailsData = detailsUser ?? detailsTarget

  return (
    <section>
      <AdminPageHeader
        title="Manage Users"
        description="Review customer, vendor, and admin accounts."
        meta={
          state === "success"
            ? `${users.length} ${users.length === 1 ? "account" : "accounts"}`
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
            placeholder="Search by name or email"
            className="h-11 w-full rounded-xl border border-border bg-background/70 pr-4 pl-10 text-sm text-foreground shadow-sm transition-all outline-none placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLE_FILTERS.map((item) => {
            const active = roleFilter === item.value

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setRoleFilter(item.value)}
                aria-pressed={active}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[0.6rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-gold/50 bg-gold/10 text-gold-strong"
                    : "border-border bg-background/60 text-muted-foreground hover:border-gold/40 hover:text-foreground"
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 font-numeric text-[0.56rem] tabular-nums",
                    active
                      ? "bg-gold/20 text-gold-strong"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {counts[item.value] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {state === "loading" ? (
        <div className="mt-6 space-y-4">
          <UserCardSkeleton />
          <UserCardSkeleton />
          <UserCardSkeleton />
        </div>
      ) : null}

      {state === "error" ? (
        <div className="mt-6 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            We couldn&apos;t load users
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Something went wrong while fetching the user list. Please try again.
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

      {state === "success" && visibleUsers.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
            <Inbox className="size-6" />
          </span>
          <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            No users found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Try a different search term or role filter to find the account you
            are looking for.
          </p>
        </div>
      ) : null}

      {state === "success" && visibleUsers.length > 0 ? (
        <div className="mt-6 space-y-4">
          {visibleUsers.map((user) => {
            const isSelf = currentUserId === user.id

            return (
              <article
                key={user.id}
                className="rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_50px_-40px_rgba(42,38,34,0.45)] transition-colors duration-200 hover:border-gold/40 sm:p-5 dark:shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <UserAvatar user={user} />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-heading text-lg leading-tight font-semibold tracking-tight text-foreground sm:text-xl">
                        {user.name || user.email || "Unknown user"}
                      </h2>
                      <UserStatusBadge
                        status={user.isBlocked ? "blocked" : "active"}
                      />
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Mail className="size-3 shrink-0" />
                      <span className="truncate">
                        {user.email || "No email shared"}
                      </span>
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <UserRoleBadge role={user.role} />
                      <UserPlanBadge plan={user.plan} />
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Joined {formatDate(user.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
                    <button
                      type="button"
                      onClick={() => openDetails(user)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Eye className="size-3.5" />
                      Details
                    </button>

                    {isSelf ? (
                      <span className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-muted/40 px-4 text-[0.6rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                        You
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActionTarget(user)}
                        className={cn(
                          "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-[0.62rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          user.isBlocked
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 focus-visible:ring-emerald-500/50 dark:text-emerald-300"
                            : "border-destructive/40 bg-destructive/5 text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/50"
                        )}
                      >
                        {user.isBlocked ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Ban className="size-3.5" />
                        )}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </button>
                    )}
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
                  {detailsData?.name || detailsData?.email || "User details"}
                </Dialog.Title>
                <Dialog.Description className="mt-1.5 text-sm text-muted-foreground">
                  Account details for this WedPlan member.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close user details"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
              >
                <X className="size-4" />
              </Dialog.Close>
            </div>

            {detailsState === "loading" ? (
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-background/60 p-4 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-gold-strong" />
                Loading account details from the database...
              </div>
            ) : null}

            {detailsState === "error" ? (
              <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-sm text-destructive">{detailsError}</p>
                {detailsTarget ? (
                  <button
                    type="button"
                    onClick={() => openDetails(detailsTarget)}
                    className="mt-3 inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-4 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </button>
                ) : null}
              </div>
            ) : null}

            {detailsState === "success" && detailsUser ? (
              <div className="mt-5 space-y-5">
                <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/60 p-4">
                  <UserAvatar user={detailsUser} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {detailsUser.name || detailsUser.email || "Unknown user"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {detailsUser.email || "No email shared"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                    <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Role
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <UserRoleBadge role={detailsUser.role} />
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                    <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Plan
                    </p>
                    <div className="mt-2">
                      <UserPlanBadge plan={detailsUser.plan} />
                    </div>
                  </div>
                  {detailsUser.businessName ? (
                    <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                      <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                        Business name
                      </p>
                      <p className="mt-2 text-sm font-medium text-foreground">
                        {detailsUser.businessName}
                      </p>
                    </div>
                  ) : null}
                  <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                    <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Status
                    </p>
                    <div className="mt-2">
                      <UserStatusBadge
                        status={detailsUser.isBlocked ? "blocked" : "active"}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/60 p-3.5">
                    <p className="text-[0.58rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                      Account ID
                    </p>
                    <div className="mt-2 flex items-start gap-2">
                      <p className="min-w-0 flex-1 font-mono text-xs break-all text-foreground">
                        {detailsUser.id}
                      </p>
                      <button
                        type="button"
                        onClick={() => void copyAccountId(detailsUser.id)}
                        aria-label={
                          isIdCopied ? "Account ID copied" : "Copy account ID"
                        }
                        title="Copy account ID"
                        className="grid size-7 shrink-0 place-items-center rounded-md border border-border/70 bg-background/70 text-muted-foreground transition-colors duration-200 outline-none hover:border-gold/50 hover:text-gold-strong focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
                      >
                        {isIdCopied ? (
                          <Check className="size-3.5" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>
                    <span role="status" aria-live="polite" className="sr-only">
                      {isIdCopied ? "Account ID copied" : ""}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={actionTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setActionTarget(null)
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl transition-[scale,opacity] duration-200 ease-out outline-none data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-start gap-3.5">
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-full border",
                  actionTarget?.isBlocked
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                )}
              >
                {actionTarget?.isBlocked ? (
                  <Check className="size-5" />
                ) : (
                  <Ban className="size-5" />
                )}
              </span>
              <div className="min-w-0">
                <Dialog.Title className="font-heading text-lg font-semibold text-foreground">
                  {actionTarget?.isBlocked
                    ? "Unblock this user?"
                    : "Block this user?"}
                </Dialog.Title>
                <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {actionTarget?.isBlocked
                    ? `${actionTarget?.name ?? actionTarget?.email ?? "This user"} will regain access to the platform.`
                    : `${actionTarget?.name ?? actionTarget?.email ?? "This user"} will no longer be able to access protected features or perform protected actions.`}{" "}
                  This cannot be undone.
                </Dialog.Description>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-foreground uppercase transition-colors duration-200 outline-none hover:border-gold/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                Keep active
              </Dialog.Close>
              <button
                type="button"
                onClick={() => actionTarget && void toggleBlock(actionTarget)}
                disabled={isUpdating}
                className={cn(
                  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[0.62rem] font-semibold tracking-[0.14em] text-white uppercase transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70",
                  actionTarget?.isBlocked
                    ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500/50 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                    : "bg-destructive hover:bg-destructive/90 focus-visible:ring-destructive/50"
                )}
              >
                {isUpdating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : actionTarget?.isBlocked ? (
                  <Check className="size-4" />
                ) : (
                  <Ban className="size-4" />
                )}
                {isUpdating
                  ? "Saving..."
                  : actionTarget?.isBlocked
                    ? "Yes, unblock user"
                    : "Yes, block user"}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}
