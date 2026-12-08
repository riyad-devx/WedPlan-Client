import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { getUserById } from "@/lib/users-server"
import {
  cancelCustomerBooking,
  getCustomerBooking,
} from "@/lib/bookings-server"
import type { BookingResponse } from "@/lib/types/booking"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

async function requireCustomer() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Please sign in to view your bookings." },
        { status: 401 }
      ),
    }
  }

  if (session.user.role !== "customer") {
    return {
      error: NextResponse.json(
        { error: "Only customer accounts can manage bookings." },
        { status: 403 }
      ),
    }
  }

  const user = await getUserById(session.user.id)

  if (user?.isBlocked) {
    return {
      error: NextResponse.json(
        { error: "This account has been blocked. Please contact support." },
        { status: 403 }
      ),
    }
  }

  return { customerId: session.user.id }
}

export async function GET(_request: Request, context: RouteContext) {
  const authResult = await requireCustomer()

  if ("error" in authResult) {
    return authResult.error
  }

  const { id } = await context.params
  const booking = await getCustomerBooking(id, authResult.customerId)

  if (!booking) {
    return NextResponse.json(
      { error: "This booking could not be found." },
      { status: 404 }
    )
  }

  const response: BookingResponse = { booking }

  return NextResponse.json(response)
}

export async function PATCH(_request: Request, context: RouteContext) {
  const authResult = await requireCustomer()

  if ("error" in authResult) {
    return authResult.error
  }

  const { id } = await context.params
  const result = await cancelCustomerBooking(id, authResult.customerId)

  if (!result.ok) {
    if (result.reason === "not-found") {
      return NextResponse.json(
        { error: "This booking could not be found." },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: "Only pending bookings can be cancelled." },
      { status: 409 }
    )
  }

  const response: BookingResponse = { booking: result.booking }

  return NextResponse.json(response)
}
