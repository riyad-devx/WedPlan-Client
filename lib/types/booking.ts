export const BOOKING_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
] as const

export type BookingStatus = (typeof BOOKING_STATUSES)[number]

/** Booking shape returned to the signed-in customer (never includes customerId). */
export type CustomerBooking = {
  id: string
  serviceId: string
  serviceTitle: string
  serviceCategory: string
  serviceImage: string | null
  serviceLocation: string
  price: number
  vendorId: string
  vendorName: string
  vendorEmail: string | null
  vendorImage: string | null
  eventDate: string
  eventLocation: string
  message: string
  status: BookingStatus
  createdAt: string
  updatedAt: string
}

/** Booking shape returned to the vendor who owns the requested service. */
export type VendorBooking = {
  id: string
  serviceId: string
  serviceTitle: string
  serviceCategory: string
  serviceImage: string | null
  serviceLocation: string
  price: number
  customerId: string
  customerName: string
  customerEmail: string
  customerImage: string | null
  eventDate: string
  eventLocation: string
  message: string
  status: BookingStatus
  createdAt: string
  updatedAt: string
}

export type BookingListResponse = {
  bookings: CustomerBooking[]
}

export type BookingResponse = {
  booking: CustomerBooking
}

export type VendorBookingListResponse = {
  bookings: VendorBooking[]
}

export type VendorBookingResponse = {
  booking: VendorBooking
}
