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

export type ServiceListResponse = {
  services: Service[]
}
