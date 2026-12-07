import { ObjectId } from "mongodb"
import { NextResponse } from "next/server"

import { db } from "@/lib/db"
import { normalizeVendorPlan } from "@/lib/plans"
import { requireVendor } from "@/lib/require-vendor"
import { listVendorBookings, type BookingDocument } from "@/lib/bookings-server"
import { ACTIVE_SERVICE_STATUSES, type ServiceDocument } from "@/lib/services"
import { listVendorServices } from "@/lib/vendor-services-server"
import type { VendorOverviewResponse } from "@/lib/types/vendor-overview"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Returns live counts for the signed-in vendor only. The vendor id always
 * comes from the authenticated session; nothing is read from the request.
 */
export async function GET() {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const vendorId = auth.vendorId
  const services = db.collection<ServiceDocument>("services")
  const bookings = db.collection<BookingDocument>("bookings")

  const [
    totalServices,
    activeServices,
    pendingBookingRequests,
    acceptedBookings,
    account,
    recentBookings,
    recentServices,
  ] = await Promise.all([
    services.countDocuments({ vendorId }),
    // Same definition the plan limit uses: pending + approved listings.
    services.countDocuments({
      vendorId,
      status: { $in: ACTIVE_SERVICE_STATUSES },
    }),
    bookings.countDocuments({
      vendorId,
      $or: [{ status: "pending" }, { status: { $exists: false } }],
    }),
    bookings.countDocuments({ vendorId, status: "accepted" }),
    db
      .collection("user")
      .findOne({ _id: new ObjectId(vendorId) }, { projection: { plan: 1 } }),
    // Previews for the dashboard sections below the summary cards.
    listVendorBookings(vendorId, 5),
    listVendorServices(vendorId, 5),
  ])

  const response: VendorOverviewResponse = {
    overview: {
      totalServices,
      activeServices,
      pendingBookingRequests,
      acceptedBookings,
      plan: normalizeVendorPlan(account?.plan),
      recentBookings,
      recentServices,
    },
  }

  return NextResponse.json(response)
}
