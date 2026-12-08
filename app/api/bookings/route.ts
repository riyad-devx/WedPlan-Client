import { headers } from "next/headers"
import { ObjectId } from "mongodb"
import { NextResponse } from "next/server"

import { auth, db } from "@/lib/auth"
import { getUserById } from "@/lib/users-server"
import type { ServiceDocument } from "@/lib/services"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_MESSAGE_LENGTH = 1000
const MAX_LOCATION_LENGTH = 160

function parseEventDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split("-").map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to request a booking." },
      { status: 401 }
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

  if (session.user.role === "admin") {
    return NextResponse.json(
      { error: "Admins cannot submit customer booking requests." },
      { status: 403 }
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

  const today = new Date()
  today.setHours(0, 0, 0, 0)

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

  const result = await db.collection("bookings").insertOne(booking)

  return NextResponse.json(
    { booking: { id: result.insertedId.toString(), ...booking } },
    { status: 201 }
  )
}
