"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react"
import Link from "next/link"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { getInitials } from "./initials"
import { NavLinks } from "./nav-links"
import {
  dashboardRouteForRole,
  ROUTES,
  settingsRouteForRole,
} from "./nav-config"
import { SiteLogo } from "./site-logo"
import { ThemeToggle } from "./theme-toggle"
import { useSignOut } from "./use-sign-out"
import type { NavbarUser } from "./user-menu"

const sheetItemClass =
  "flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors duration-200 hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"

export function MobileNav({
  user,
  isPending,
}: {
  user: NavbarUser | null
  isPending: boolean
}) {
  const [open, setOpen] = React.useState(false)
  const { handleSignOut, isSigningOut } = useSignOut()
  const name =
    user?.name?.trim() || user?.email?.split("@")[0] || "Your account"

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Open menu"
        className="grid size-9 shrink-0 place-items-center rounded-full border border-transparent text-muted-foreground transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-border hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 active:translate-y-0 lg:hidden"
      >
        <Menu className="size-4" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(88vw,22rem)] flex-col overflow-y-auto border-l border-border bg-background px-6 py-6 shadow-2xl transition-transform duration-300 ease-out outline-none data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full">
          <Dialog.Title className="sr-only">Site menu</Dialog.Title>
          <Dialog.Description className="sr-only">
            Navigate WedPlan and manage your account.
          </Dialog.Description>

          <div className="flex items-center justify-between gap-4">
            <SiteLogo />
            <Dialog.Close
              aria-label="Close menu"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-border/70 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <div className="mt-9">
            <p className="px-4 text-[0.6rem] font-semibold tracking-[0.34em] text-muted-foreground uppercase">
              Explore
            </p>
            <NavLinks
              indicator="none"
              role={user?.role}
              className="mt-2 flex-col items-stretch gap-0.5 [&>a]:w-full [&>a]:px-4 [&>a]:py-3 [&>a]:text-[0.95rem]"
              onNavigate={() => setOpen(false)}
            />
          </div>

          <div className="mt-9 border-t border-border/70 pt-6">
            {isPending ? (
              <div className="h-20 animate-pulse rounded-2xl bg-muted" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3 px-1">
                  <Avatar className="size-10 ring-1 ring-gold/30">
                    {user.image ? (
                      <AvatarImage src={user.image} alt="" />
                    ) : null}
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

                <div className="mt-4 flex flex-col gap-1">
                  <Link
                    href={dashboardRouteForRole(user.role)}
                    onClick={() => setOpen(false)}
                    className={sheetItemClass}
                  >
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                  <Link
                    href={settingsRouteForRole(user.role)}
                    onClick={() => setOpen(false)}
                    className={sheetItemClass}
                  >
                    <Settings className="size-4" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    disabled={isSigningOut}
                    onClick={() => {
                      setOpen(false)
                      void handleSignOut()
                    }}
                    className={cn(
                      sheetItemClass,
                      "text-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                    )}
                  >
                    <LogOut className="size-4" />
                    {isSigningOut ? "Signing out…" : "Logout"}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2.5">
                <Link
                  href={ROUTES.signIn}
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background/60 px-5 text-sm font-medium text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none active:translate-y-0"
                >
                  Sign In
                </Link>
                <Link
                  href={ROUTES.signUp}
                  onClick={() => setOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-gold px-5 text-[0.72rem] font-semibold tracking-[0.18em] text-[#1b1917] uppercase shadow-[0_14px_30px_-16px_rgba(176,141,87,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-strong hover:shadow-[0_18px_34px_-16px_rgba(176,141,87,0.95)] focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:translate-y-0 active:shadow-sm"
                >
                  Sign Up
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </div>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-5">
            <span className="text-xs text-muted-foreground">Appearance</span>
            <ThemeToggle />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
