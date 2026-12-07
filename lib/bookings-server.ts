import { ObjectId } from "mongodb"
import type { WithId } from "mongodb"

import { db } from "./db"
import type {
  BookingStatus,
  CustomerBooking,
  VendorBooking,
} from "./types/booking"

type VendorDocument = {
  name?: string | null
  email?: string | null
  image?: string | null
}

type CustomerDocument = {
  name?: string | null
  email?: string | null
  image?: string | null
}

export type BookingDocument = {
  serviceId: string
  serviceTitle: string
  serviceCategory: string
  serviceImage?: string | null
  serviceLocation: string
  price: number
  vendorId: string
  vendorName: string
  customerId: string
  customerName?: string
  customerEmail?: string
  eventDate: Date
  eventLocation: string
  message?: string
  status?: BookingStatus
  createdAt: Date
  updatedAt: Date
}

function mapBookingDocument(
  booking: WithId<BookingDocument>,
  vendor: VendorDocument | null
): CustomerBooking {
  return {
    id: booking._id.toString(),
    serviceId: booking.serviceId,
    serviceTitle: booking.serviceTitle,
    serviceCategory: booking.serviceCategory,
    serviceImage: booking.serviceImage ?? null,
    serviceLocation: booking.serviceLocation,
    price: booking.price,
    vendorId: booking.vendorId,
    vendorName: booking.vendorName,
    vendorEmail: vendor?.email ?? null,
    vendorImage: vendor?.image ?? null,
    eventDate: booking.eventDate.toISOString(),
    eventLocation: booking.eventLocation,
    message: booking.message ?? "",
    status: booking.status ?? "pending",
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  }
}

async function findVendorsById(vendorIds: string[]) {
  const validIds = vendorIds.filter((vendorId) => ObjectId.isValid(vendorId))

  const vendors = validIds.length
    ? await db
        .collection("user")
        .find({
          _id: { $in: validIds.map((vendorId) => new ObjectId(vendorId)) },
        })
        .toArray()
    : []

  return new Map(
    vendors.map((vendor) => [
      vendor._id.toString(),
      vendor as unknown as VendorDocument,
    ])
  )
}

async function findCustomersById(customerIds: string[]) {
  const validIds = customerIds.filter((customerId) =>
    ObjectId.isValid(customerId)
  )

  const customers = validIds.length
    ? await db
        .collection("user")
        .find({
          _id: { $in: validIds.map((customerId) => new ObjectId(customerId)) },
        })
        .toArray()
    : []

  return new Map(
    customers.map((customer) => [
      customer._id.toString(),
      customer as unknown as CustomerDocument,
    ])
  )
}

/** All bookings that belong to one customer, newest request first. */
export async function listCustomerBookings(
  customerId: string
): Promise<CustomerBooking[]> {
  const bookings = await db
    .collection<BookingDocument>("bookings")
    .find({ customerId })
    .sort({ createdAt: -1 })
    .toArray()

  const vendorsById = await findVendorsById([
    ...new Set(bookings.map((booking) => booking.vendorId).filter(Boolean)),
  ])

  return bookings.map((booking) =>
    mapBookingDocument(booking, vendorsById.get(booking.vendorId) ?? null)
  )
}

/** A single booking, scoped to its owner so cross-customer access is impossible. */
export async function getCustomerBooking(
  id: string,
  customerId: string
): Promise<CustomerBooking | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const booking = await db
    .collection<BookingDocument>("bookings")
    .findOne({ _id: new ObjectId(id), customerId })

  if (!booking) {
    return null
  }

  const vendorsById = await findVendorsById([booking.vendorId])

  return mapBookingDocument(booking, vendorsById.get(booking.vendorId) ?? null)
}

export type CancelBookingResult =
  | { ok: true; booking: CustomerBooking }
  | { ok: false; reason: "not-found" | "not-cancellable" }

/**
 * Cancels a pending booking that belongs to the given customer. The ownership
 * and status filters are part of the write itself, so a booking can never be
 * cancelled twice or on behalf of another customer.
 */
export async function cancelCustomerBooking(
  id: string,
  customerId: string
): Promise<CancelBookingResult> {
  if (!ObjectId.isValid(id)) {
    return { ok: false, reason: "not-found" }
  }

  const bookings = db.collection<BookingDocument>("bookings")
  const _id = new ObjectId(id)

  const existing = await bookings.findOne({ _id, customerId })

  if (!existing) {
    return { ok: false, reason: "not-found" }
  }

  if ((existing.status ?? "pending") !== "pending") {
    return { ok: false, reason: "not-cancellable" }
  }

  const updated = await bookings.findOneAndUpdate(
    {
      _id,
      customerId,
      $or: [{ status: "pending" }, { status: { $exists: false } }],
    },
    { $set: { status: "cancelled", updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  if (!updated) {
    return { ok: false, reason: "not-cancellable" }
  }

  const vendorsById = await findVendorsById([updated.vendorId])

  return {
    ok: true,
    booking: mapBookingDocument(
      updated,
      vendorsById.get(updated.vendorId) ?? null
    ),
  }
}

/** Maps a booking document to the shape the owning vendor receives. */
function mapVendorBookingDocument(
  booking: WithId<BookingDocument>,
  customer: CustomerDocument | null
): VendorBooking {
  return {
    id: booking._id.toString(),
    serviceId: booking.serviceId,
    serviceTitle: booking.serviceTitle,
    serviceCategory: booking.serviceCategory,
    serviceImage: booking.serviceImage ?? null,
    serviceLocation: booking.serviceLocation,
    price: booking.price,
    customerId: booking.customerId,
    customerName: booking.customerName || customer?.name || "",
    customerEmail: booking.customerEmail || customer?.email || "",
    customerImage: customer?.image ?? null,
    eventDate: booking.eventDate.toISOString(),
    eventLocation: booking.eventLocation,
    message: booking.message ?? "",
    status: booking.status ?? "pending",
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  }
}

/**
 * Booking requests for services owned by one vendor, newest first. An optional
 * limit keeps dashboard previews cheap without changing the full list.
 */
export async function listVendorBookings(
  vendorId: string,
  limit?: number
): Promise<VendorBooking[]> {
  const cursor = db
    .collection<BookingDocument>("bookings")
    .find({ vendorId })
    .sort({ createdAt: -1 })

  const bookings = await (
    limit && limit > 0 ? cursor.limit(limit) : cursor
  ).toArray()

  const customersById = await findCustomersById([
    ...new Set(bookings.map((booking) => booking.customerId).filter(Boolean)),
  ])

  return bookings.map((booking) =>
    mapVendorBookingDocument(
      booking,
      customersById.get(booking.customerId) ?? null
    )
  )
}

/** A single booking request, scoped to the vendor who owns the service. */
export async function getVendorBooking(
  id: string,
  vendorId: string
): Promise<VendorBooking | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const booking = await db
    .collection<BookingDocument>("bookings")
    .findOne({ _id: new ObjectId(id), vendorId })

  if (!booking) {
    return null
  }

  const customersById = await findCustomersById([booking.customerId])

  return mapVendorBookingDocument(
    booking,
    customersById.get(booking.customerId) ?? null
  )
}

export type VendorBookingDecisionResult =
  | { ok: true; booking: VendorBooking }
  | { ok: false; reason: "not-found" | "not-pending" }

/**
 * Accepts or rejects a pending request. The vendor id and the pending filter
 * are part of the write itself, so a request can never be processed twice,
 * for another vendor, or after the customer cancelled it.
 */
export async function decideVendorBooking(
  id: string,
  vendorId: string,
  decision: "accepted" | "rejected"
): Promise<VendorBookingDecisionResult> {
  if (!ObjectId.isValid(id)) {
    return { ok: false, reason: "not-found" }
  }

  const bookings = db.collection<BookingDocument>("bookings")
  const _id = new ObjectId(id)

  const updated = await bookings.findOneAndUpdate(
    {
      _id,
      vendorId,
      $or: [{ status: "pending" }, { status: { $exists: false } }],
    },
    { $set: { status: decision, updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  if (!updated) {
    const existing = await bookings.findOne({ _id, vendorId })

    return {
      ok: false,
      reason: existing ? "not-pending" : "not-found",
    }
  }

  const customersById = await findCustomersById([updated.customerId])

  return {
    ok: true,
    booking: mapVendorBookingDocument(
      updated,
      customersById.get(updated.customerId) ?? null
    ),
  }
}
