"use client"

import type { LucideIcon } from "lucide-react"
import { House, LogOut } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { getInitials } from "@/components/navbar/initials"
import { SiteLogo } from "@/components/navbar/site-logo"
import { ThemeToggle } from "@/components/navbar/theme-toggle"
import { useSignOut } from "@/components/navbar/use-sign-out"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { AppRole } from "@/lib/roles"
import { cn } from "@/lib/utils"

export type DashboardUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}

export type DashboardNavItem = {
  label: string
  href: string
  icon: LucideIcon
}

export function DashboardSidebar({
  role,
  portalName,
  user,
  items,
}: {
  role: AppRole
  portalName: string
  user: DashboardUser
  items: DashboardNavItem[]
}) {
  const pathname = usePathname()
  const { handleSignOut, isSigningOut } = useSignOut()
  const name = user.name?.trim() || user.email?.split("@")[0] || "Your account"
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1)
  const homeHref = `/dashboard/${role}`

  return (
    <div className="rounded-3xl border border-border/70 bg-card/90 p-3 shadow-[0_18px_50px_-32px_rgba(42,38,34,0.45)] backdrop-blur-xl dark:shadow-[0_22px_60px_-32px_rgba(0,0,0,0.85)]">
      <div className="px-2 pt-1 pb-3">
        <SiteLogo />
      </div>

      <div className="rounded-2xl bg-muted/45 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[0.58rem] font-semibold tracking-[0.32em] text-muted-foreground uppercase">
            Workspace
          </p>
          <span className="shrink-0 rounded-full border border-gold/35 bg-gold/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.18em] text-gold-strong uppercase">
            {roleLabel}
          </span>
        </div>
        <p className="mt-1 font-display text-xl leading-none text-foreground">
          {portalName}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <Avatar className="size-10 ring-1 ring-gold/30">
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback>
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {name}
            </p>
            {user.email ? (
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <nav
        aria-label={`${roleLabel} dashboard`}
        className="mt-3 flex flex-col gap-1"
      >
        {items.map((item) => {
          const active =
            item.href === homeHref
              ? pathname === homeHref
              : pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
                active
                  ? "bg-gold text-[#1b1917] shadow-[0_10px_24px_-16px_rgba(176,141,87,0.9)] hover:bg-gold-strong"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-4 border-t border-border/70 pt-3">
        <div className="flex items-center justify-between px-3 py-1">
          <span className="text-xs text-muted-foreground">Appearance</span>
          <ThemeToggle />
        </div>

        <Link
          href="/"
          className="mt-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-200 outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50"
        >
          <House className="size-4 shrink-0" />
          Back to Home
        </Link>

        <button
          type="button"
          disabled={isSigningOut}
          onClick={() => void handleSignOut()}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-destructive transition-colors duration-200 outline-none hover:bg-destructive/10 focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:opacity-50"
        >
          <LogOut className="size-4 shrink-0" />
          {isSigningOut ? "Signing out…" : "Logout"}
        </button>
      </div>
    </div>
  )
}
