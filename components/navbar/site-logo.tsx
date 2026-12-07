import Link from "next/link"

import { cn } from "@/lib/utils"
import { ROUTES } from "./nav-config"

export function SiteLogo({ className }: { className?: string }) {
  return (
    <Link
      href={ROUTES.home}
      aria-label="WedPlan home"
      className={cn(
        "group/logo inline-flex shrink-0 items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className
      )}
    >
      <span
        aria-hidden
        className="relative grid size-10 place-items-center rounded-full border border-gold/45 bg-gold/[0.06] transition-colors duration-300 group-hover/logo:border-gold/80 group-hover/logo:bg-gold/10 dark:bg-gold/[0.08]"
      >
        <span className="pointer-events-none absolute -top-[3px] left-1/2 size-[5px] -translate-x-1/2 rotate-45 rounded-[1px] bg-gold shadow-[0_0_8px_rgba(176,141,87,0.75)]" />
        <span className="font-display text-[1.1rem] leading-none font-semibold text-gold-strong">
          W
        </span>
      </span>

      <span className="font-display text-[1.7rem] leading-none tracking-[0.01em]">
        <span className="font-semibold text-foreground">Wed</span>
        <span className="ml-[0.05em] font-medium text-gold-strong italic">
          Plan
        </span>
      </span>
    </Link>
  )
}
