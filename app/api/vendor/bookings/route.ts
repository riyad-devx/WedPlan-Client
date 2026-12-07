import { NextResponse } from "next/server"

import { listVendorBookings } from "@/lib/bookings-server"
import { requireVendor } from "@/lib/require-vendor"
import type { VendorBookingListResponse } from "@/lib/types/booking"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Lists booking requests for the signed-in vendor's services only. */
export async function GET() {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  // The vendor id always comes from the session, never from the request.
  const bookings = await listVendorBookings(auth.vendorId)
  const response: VendorBookingListResponse = { bookings }

  return NextResponse.json(response)
}
