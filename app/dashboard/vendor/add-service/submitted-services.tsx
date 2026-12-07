import { CalendarDays, Camera, MapPin } from "lucide-react"

import type { ServiceStatus } from "@/lib/services"
import { cn } from "@/lib/utils"

export type SubmittedService = {
  id: string
  name: string
  category: string
  price: number
  location: string
  coverImage: string | null
  status: ServiceStatus
  createdAt: Date
}

const statusLabels: Record<ServiceStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
}

const statusStyles: Record<ServiceStatus, string> = {
  pending: "border-gold/40 bg-gold/10 text-gold-strong",
  approved:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

export function SubmittedServices({
  services,
}: {
  services: SubmittedService[]
}) {
  return (
    <section className="rounded-3xl border border-border/70 bg-card/80 p-5 shadow-[0_18px_50px_-36px_rgba(42,38,34,0.4)] sm:p-7 dark:shadow-[0_22px_60px_-36px_rgba(0,0,0,0.8)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Your submitted services
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track the approval status of every service you publish.
          </p>
        </div>
        <span className="rounded-full border border-border bg-muted/60 px-3 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          {services.length} total
        </span>
      </div>

      {services.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-6 py-10 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
            <Camera className="size-5" />
          </span>
          <p className="mt-3 text-sm font-medium text-foreground">
            No services yet
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Your first submission will appear here with its approval status.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border/70">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-full shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted sm:size-16">
                {service.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.coverImage}
                    alt={service.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="grid size-full place-items-center text-muted-foreground">
                    <Camera className="size-5" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {service.name}
                  </p>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[0.58rem] font-semibold tracking-[0.12em] uppercase",
                      statusStyles[service.status]
                    )}
                  >
                    {statusLabels[service.status]}
                  </span>
                </div>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  {service.category} · $
                  {service.price.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3" />
                    {service.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="size-3" />
                    Submitted {dateFormatter.format(service.createdAt)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
