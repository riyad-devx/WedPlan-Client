import { headers } from "next/headers"
import { ObjectId } from "mongodb"
import { NextResponse } from "next/server"

import { auth, db } from "@/lib/auth"
import { rateLimit } from "@/lib/rate-limit"
import { getUserById } from "@/lib/users-server"
import type { ServiceDocument } from "@/lib/services"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_MESSAGE_LENGTH = 1000
const MAX_LOCATION_LENGTH = 160
const BOOKING_LIMIT = 20
const BOOKING_WINDOW_MS = 60 * 60 * 1000

/**
 * Parses a `YYYY-MM-DD` event date into the canonical booking representation:
 * midnight UTC of that calendar day. Both the Next.js route and the Express
 * API store eventDate this way so duplicate detection compares equal values
 * regardless of the server timezone.
 */
function parseEventDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }

  return date
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  )
}

const DUPLICATE_BOOKING_MESSAGE =
  "You already have a booking for this service on this date."

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to request a booking." },
      { status: 401 }
    )
  }

  // Only customers may create booking requests. Vendors and admins are
  // rejected here even though the UI never shows them this form.
  if (session.user.role !== "customer") {
    return NextResponse.json(
      { error: "Only customer accounts can submit booking requests." },
      { status: 403 }
    )
  }

  const limit = rateLimit(
    `booking:${session.user.id}`,
    BOOKING_LIMIT,
    BOOKING_WINDOW_MS
  )

  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many booking requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The booking request could not be read." },
      { status: 400 }
    )
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {}

  const serviceId =
    typeof payload.serviceId === "string" ? payload.serviceId.trim() : ""

  if (!ObjectId.isValid(serviceId)) {
    return NextResponse.json(
      { error: "This service link is invalid." },
      { status: 400 }
    )
  }

  const service = await db
    .collection<ServiceDocument>("services")
    .findOne({ _id: new ObjectId(serviceId) })

  if (!service) {
    return NextResponse.json(
      { error: "This service could not be found." },
      { status: 404 }
    )
  }

  if (service.status !== "approved" || !service.isActive) {
    return NextResponse.json(
      { error: "This service is not available for booking." },
      { status: 409 }
    )
  }

  const user = await getUserById(session.user.id)

  if (user?.isBlocked) {
    return NextResponse.json(
      { error: "This account has been blocked. Please contact support." },
      { status: 403 }
    )
  }

  if (service.vendorId === session.user.id) {
    return NextResponse.json(
      { error: "You cannot book your own service." },
      { status: 403 }
    )
  }

  const rawEventDate =
    typeof payload.eventDate === "string" ? payload.eventDate.trim() : ""
  const eventDate = parseEventDate(rawEventDate)

  if (!eventDate) {
    return NextResponse.json(
      { error: "Choose a valid event date." },
      { status: 400 }
    )
  }

  const localNow = new Date()
  const today = new Date(
    Date.UTC(localNow.getFullYear(), localNow.getMonth(), localNow.getDate())
  )

  if (eventDate < today) {
    return NextResponse.json(
      { error: "The event date must be today or later." },
      { status: 400 }
    )
  }

  const eventLocation =
    typeof payload.eventLocation === "string"
      ? payload.eventLocation.trim()
      : ""

  if (eventLocation.length < 2) {
    return NextResponse.json(
      { error: "Enter the event location or venue." },
      { status: 400 }
    )
  }

  if (eventLocation.length > MAX_LOCATION_LENGTH) {
    return NextResponse.json(
      {
        error: `Keep the event location under ${MAX_LOCATION_LENGTH} characters.`,
      },
      { status: 400 }
    )
  }

  const message =
    typeof payload.message === "string" ? payload.message.trim() : ""

  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `Keep the message under ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 }
    )
  }

  // A customer may book a service only once per event date. The check below
  // gives a friendly 409, while the unique index on
  // (customerId, serviceId, eventDate) is what makes concurrent requests safe:
  // the losing insert fails with a duplicate key error and is mapped to 409.
  const duplicate = await db.collection("bookings").findOne({
    customerId: session.user.id,
    serviceId,
    eventDate,
  })

  if (duplicate) {
    return NextResponse.json(
      { error: DUPLICATE_BOOKING_MESSAGE },
      { status: 409 }
    )
  }

  const now = new Date()
  const booking = {
    serviceId,
    serviceTitle: service.title,
    serviceCategory: service.category,
    serviceImage: service.coverImage ?? service.images[0] ?? null,
    serviceLocation: service.location,
    price: service.price,
    vendorId: service.vendorId,
    vendorName: service.vendorName,
    customerId: session.user.id,
    customerName: session.user.name ?? "",
    customerEmail: session.user.email ?? "",
    eventDate,
    eventLocation,
    message,
    status: "pending" as const,
    createdAt: now,
    updatedAt: now,
  }

  try {
    const result = await db.collection("bookings").insertOne(booking)

    return NextResponse.json(
      { booking: { id: result.insertedId.toString(), ...booking } },
      { status: 201 }
    )
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json(
        { error: DUPLICATE_BOOKING_MESSAGE },
        { status: 409 }
      )
    }

    throw error
  }
}
