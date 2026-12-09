"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import {
  ADMIN_NAV_LINK,
  CUSTOMER_NAV_LINK,
  isActivePath,
  NAV_LINKS,
  VENDOR_NAV_LINK,
} from "./nav-config"

export function NavLinks({
  className,
  onNavigate,
  indicator = "underline",
  role,
}: {
  className?: string
  onNavigate?: () => void
  indicator?: "underline" | "none"
  role?: string | null
}) {
  const pathname = usePathname()
  const links =
    role === "admin"
      ? [...NAV_LINKS, ADMIN_NAV_LINK]
      : role === "vendor"
        ? [...NAV_LINKS, VENDOR_NAV_LINK]
        : role === "customer"
          ? [...NAV_LINKS, CUSTOMER_NAV_LINK]
          : NAV_LINKS

  return (
    <nav aria-label="Main" className={cn("flex items-center", className)}>
      {links.map((link) => {
        const active = isActivePath(pathname, link.href)

        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group/nav relative rounded-full px-4 py-2 text-[0.82rem] font-medium tracking-[0.02em] transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
              active
                ? indicator === "none"
                  ? "bg-gold/10 text-gold-strong"
                  : "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {link.label}
            {indicator === "underline" ? (
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-4 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300",
                  active
                    ? "scale-x-100"
                    : "scale-x-0 group-hover/nav:scale-x-100"
                )}
              />
            ) : null}
          </Link>
        )
      })}
    </nav>
  )
}
