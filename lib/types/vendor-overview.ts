import type { VendorPlan } from "@/lib/plans"
import type { VendorBooking } from "@/lib/types/booking"
import type { Service } from "@/lib/types/service"

/** Live statistics shown on the vendor dashboard overview. */
export type VendorOverview = {
  totalServices: number
  activeServices: number
  pendingBookingRequests: number
  acceptedBookings: number
  plan: VendorPlan
  /** Latest five requests for this vendor's services, newest first. */
  recentBookings: VendorBooking[]
  /** Latest five services owned by this vendor, newest first. */
  recentServices: Service[]
}

export type VendorOverviewResponse = {
  overview: VendorOverview
}
