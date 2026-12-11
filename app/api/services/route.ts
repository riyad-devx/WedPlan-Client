import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth, db } from "@/lib/auth"
import { FREE_SERVICE_LIMIT, normalizeVendorPlan } from "@/lib/plans"
import { rateLimit } from "@/lib/rate-limit"
import {
  ACTIVE_SERVICE_STATUSES,
  validateServiceInput,
  type ServiceDocument,
} from "@/lib/services"
import { listApprovedServices } from "@/lib/services-server"
import type { PublicServiceListResponse } from "@/lib/types/service"
import { getUserById } from "@/lib/users-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SERVICE_CREATE_LIMIT = 10
const SERVICE_CREATE_WINDOW_MS = 60 * 60 * 1000

export async function GET() {
  const services = await listApprovedServices()
  const response: PublicServiceListResponse = { services }

  return NextResponse.json(response)
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to publish a service." },
      { status: 401 }
    )
  }

  if (session.user.role !== "vendor") {
    return NextResponse.json(
      { error: "Only vendor accounts can publish services." },
      { status: 403 }
    )
  }

  const user = await getUserById(session.user.id)

  if (!user) {
    return NextResponse.json(
      { error: "Your account could not be found. Please sign in again." },
      { status: 401 }
    )
  }

  if (user.isBlocked) {
    return NextResponse.json(
      { error: "This account has been blocked. Please contact support." },
      { status: 403 }
    )
  }

  // Service creation can be repeated, so it is limited per vendor account.
  const limit = rateLimit(
    `service-create:${session.user.id}`,
    SERVICE_CREATE_LIMIT,
    SERVICE_CREATE_WINDOW_MS
  )

  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many new services. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The submitted form could not be read." },
      { status: 400 }
    )
  }

  const { errors, value } = validateServiceInput(body)

  if (!value) {
    return NextResponse.json(
      { error: "Please check the form and try again.", errors },
      { status: 400 }
    )
  }

  const plan = normalizeVendorPlan(session.user.plan)
  const services = db.collection<ServiceDocument>("services")

  if (plan === "free") {
    const activeCount = await services.countDocuments({
      vendorId: session.user.id,
      status: { $in: ACTIVE_SERVICE_STATUSES },
    })

    if (activeCount >= FREE_SERVICE_LIMIT) {
      return NextResponse.json(
        {
          error: `Your free plan allows up to ${FREE_SERVICE_LIMIT} active services. Upgrade to premium to publish more.`,
          code: "PLAN_LIMIT",
        },
        { status: 403 }
      )
    }
  }

  const now = new Date()
  const document: ServiceDocument = {
    title: value.name,
    category: value.category,
    description: value.description,
    price: value.price,
    location: value.location,
    images: value.images,
    vendorId: session.user.id,
    vendorName: session.user.name?.trim() || "WedPlan vendor",
    vendorEmail: session.user.email ?? "",
    coverImage: value.images[0],
    status: "pending",
    plan,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }

  const result = await services.insertOne(document)

  return NextResponse.json(
    {
      service: {
        ...document,
        _id: result.insertedId.toString(),
      },
    },
    { status: 201 }
  )
}
