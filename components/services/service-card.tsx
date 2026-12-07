"use client"

import { ArrowRight, Heart, MapPin } from "lucide-react"

import { useRouter } from "next/navigation"
import { useSession } from "@/lib/auth-client"
import type { Service } from "@/lib/types/service"
import { cn } from "@/lib/utils"

export function ServiceCard({
  service,
  className,
}: {
  service: Service
  className?: string
}) {
  const { data: session, isPending } = useSession()
  const router = useRouter()

  const isOwner = Boolean(
    session?.user?.id && session.user.id === service.vendorId
  )
  const isPremium = service.plan === "premium"

  function handleViewDetails() {
    if (isPending) {
      return
    }

    if (!session) {
      router.push(
        `/sign-in?callbackURL=${encodeURIComponent(`/services/${service.id}`)}`
      )
      return
    }

    if (isOwner) {
      return
    }

    router.push(`/services/${service.id}`)
  }

  const vendorInitials = service.vendorName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_34px_70px_-34px_rgba(42,38,34,0.6)] dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {service.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={service.coverImage}
            alt={service.title}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid size-full place-items-center bg-muted">
            <Heart className="size-8 text-muted-foreground" />
          </div>
        )}

        <span className="absolute top-3 left-3 rounded-full border border-[#722F37]/30 bg-[#722F37]/10 px-3 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-[#722F37] uppercase backdrop-blur-md">
          {service.category}
        </span>

        {isPremium ? (
          <span className="absolute top-3 right-3 rounded-full bg-[#722F37] px-3 py-1 text-[0.6rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase">
            Featured Partner
          </span>
        ) : null}

        <span className="absolute right-3 bottom-3 inline-flex items-baseline gap-1 rounded-full bg-[#2a2622]/90 px-3 py-1.5 backdrop-blur-sm">
          <span className="text-1xl font-numeric font-semibold tracking-[0.14em] text-gold/70 uppercase tabular-nums">
            $
          </span>
          <span className="font-numeric text-sm font-semibold text-[#F2EDE5] tabular-nums">
            {service.price.toLocaleString("en-US")}
          </span>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <h3 className="truncate font-heading text-[1.35rem] leading-tight font-semibold tracking-tight text-foreground">
            {service.title}
          </h3>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            {service.location}
          </p>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {service.description}
        </p>

        <div className="mt-auto flex items-center gap-2.5">
          {service.vendorImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={service.vendorImage}
              alt=""
              className="size-10 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-muted text-[0.65rem] font-semibold text-muted-foreground">
              {vendorInitials}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              {service.vendorName}
            </p>
            <p className="text-[0.62rem] tracking-[0.14em] text-muted-foreground uppercase">
              {isPremium ? "Premium Vendor" : "Vendor"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleViewDetails}
          disabled={isPending || isOwner}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-all duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isOwner ? "Your listing" : "View Details"}
          <ArrowRight
            aria-hidden
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
          />
        </button>
      </div>
    </article>
  )
}
