import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { getUserById } from "@/lib/users-server"
import { listCustomerBookings } from "@/lib/bookings-server"
import type { BookingListResponse } from "@/lib/types/booking"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to view your bookings." },
      { status: 401 }
    )
  }

  if (session.user.role !== "customer") {
    return NextResponse.json(
      { error: "Only customer accounts can view these bookings." },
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

  // The customer id always comes from the session, never from the request.
  const bookings = await listCustomerBookings(session.user.id)
  const response: BookingListResponse = { bookings }

  return NextResponse.json(response)
}
