import type { ServiceCategory, ServiceStatus } from "@/lib/services"
import type { VendorPlan } from "@/lib/plans"

export type ServiceImage = {
  url: string
  displayUrl?: string
  thumbUrl?: string
  deleteUrl?: string
}

export type Service = {
  id: string
  title: string
  category: ServiceCategory
  description: string
  price: number
  location: string
  images: string[]
  coverImage: string | null
  vendorId: string
  vendorName: string
  vendorEmail: string
  vendorImage: string | null
  status: ServiceStatus
  plan: VendorPlan
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/**
 * Shape returned by the public services API. It deliberately omits internal
 * fields (vendorEmail, status, plan, isActive) that anonymous visitors must
 * never receive; only approved + active services are listed at all.
 */
export type PublicService = {
  id: string
  title: string
  category: ServiceCategory
  description: string
  price: number
  location: string
  images: string[]
  coverImage: string | null
  vendorId: string
  vendorName: string
  vendorImage: string | null
  createdAt: string
  updatedAt: string
}

export type PublicServiceListResponse = {
  services: PublicService[]
}

/** Vendor dashboard list: the full service document, scoped to its owner. */
export type ServiceListResponse = {
  services: Service[]
}
