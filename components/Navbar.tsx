"use client"

import * as React from "react"
import Link from "next/link"

import { useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { MobileNav } from "./navbar/mobile-nav"
import { NavLinks } from "./navbar/nav-links"
import { ROUTES } from "./navbar/nav-config"
import { SiteLogo } from "./navbar/site-logo"
import { ThemeToggle } from "./navbar/theme-toggle"
import { UserMenu } from "./navbar/user-menu"

function AuthSkeleton() {
  return (
    <div aria-hidden className="h-9 w-36 animate-pulse rounded-full bg-muted" />
  )
}

function SignedOutActions() {
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={ROUTES.signIn}
        className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-all duration-200 outline-none hover:-translate-y-0.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 active:translate-y-0"
      >
        Sign In
      </Link>
      <Link
        href={ROUTES.signUp}
        className="inline-flex h-9 items-center rounded-full bg-gold px-5 text-[0.7rem] font-semibold tracking-[0.18em] text-[#1b1917] uppercase shadow-[0_14px_30px_-16px_rgba(176,141,87,0.9)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:bg-gold-strong hover:shadow-[0_18px_34px_-16px_rgba(176,141,87,0.95)] focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 active:shadow-sm"
      >
        Sign Up
      </Link>
    </div>
  )
}

export default function Navbar() {
  const { data: session, isPending } = useSession()
  const [scrolled, setScrolled] = React.useState(false)
  const user = session?.user ?? null

  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8)
    }

    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-gradient-to-b from-background via-background/85 to-transparent"
      />

      <div
        className={cn(
          "relative mx-auto flex h-16 w-full max-w-[1240px] items-center gap-4 rounded-full border bg-nav px-4 backdrop-blur-xl transition-all duration-300 sm:h-[4.5rem] sm:px-6",
          scrolled
            ? "border-gold/25 shadow-[0_18px_50px_-24px_rgba(42,38,34,0.45)] dark:shadow-[0_22px_60px_-24px_rgba(0,0,0,0.9)]"
            : "border-border/70 shadow-[0_10px_30px_-24px_rgba(42,38,34,0.35)] dark:shadow-[0_16px_40px_-28px_rgba(0,0,0,0.8)]"
        )}
      >
        <SiteLogo />

        <NavLinks
          role={user?.role}
          className="absolute left-1/2 hidden -translate-x-1/2 lg:flex"
        />

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <ThemeToggle />

          <span aria-hidden className="hidden h-5 w-px bg-border/80 sm:block" />

          <div className="hidden items-center lg:flex">
            {isPending ? (
              <AuthSkeleton />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <SignedOutActions />
            )}
          </div>

          <MobileNav user={user} isPending={isPending} />
        </div>
      </div>
    </header>
  )
}
