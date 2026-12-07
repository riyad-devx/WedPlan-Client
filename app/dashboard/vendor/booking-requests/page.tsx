import type { Metadata } from "next"

import { VendorBookingRequests } from "@/components/dashboard/vendor-booking-requests"

export const metadata: Metadata = {
  title: "Booking Requests | WedPlan",
}

export default function BookingRequestsPage() {
  return <VendorBookingRequests />
}
