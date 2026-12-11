import { ServiceCard } from "./service-card"
import type { PublicService } from "@/lib/types/service"
import { cn } from "@/lib/utils"

export function ServiceGrid({
  services,
  className,
}: {
  services: PublicService[]
  className?: string
}) {
  if (services.length === 0) {
    return null
  }

  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  )
}
