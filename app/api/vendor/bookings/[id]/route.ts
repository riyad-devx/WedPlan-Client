import { NextResponse } from "next/server"

import { decideVendorBooking, getVendorBooking } from "@/lib/bookings-server"
import { requireVendor } from "@/lib/require-vendor"
import type { VendorBookingResponse } from "@/lib/types/booking"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

const DECISIONS = ["accepted", "rejected"] as const

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params
  const booking = await getVendorBooking(id, auth.vendorId)

  if (!booking) {
    return NextResponse.json(
      { error: "This booking request could not be found." },
      { status: 404 }
    )
  }

  const response: VendorBookingResponse = { booking }

  return NextResponse.json(response)
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The request could not be read." },
      { status: 400 }
    )
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {}
  const status = payload.status

  if (
    typeof status !== "string" ||
    !DECISIONS.includes(status as (typeof DECISIONS)[number])
  ) {
    return NextResponse.json(
      { error: "Only accept or reject decisions are allowed." },
      { status: 400 }
    )
  }

  const { id } = await context.params
  const result = await decideVendorBooking(
    id,
    auth.vendorId,
    status as (typeof DECISIONS)[number]
  )

  if (!result.ok) {
    if (result.reason === "not-found") {
      return NextResponse.json(
        { error: "This booking request could not be found." },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: "Only pending requests can be accepted or rejected." },
      { status: 409 }
    )
  }

  const response: VendorBookingResponse = { booking: result.booking }

  return NextResponse.json(response)
}
