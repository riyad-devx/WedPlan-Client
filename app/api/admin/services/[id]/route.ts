import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/require-admin"
import { API_BASE_URL } from "@/lib/config/api"
import {
  mapAdminServiceDocument,
  type AdminServiceDocument,
} from "@/lib/admin-services-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

/**
 * Returns a single service for the admin console via the API server.
 * Admin only.
 */
export async function GET(request: Request, context: RouteContext) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params

  const response = await fetch(`${API_BASE_URL}/admin/services/${id}`, {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  })

  const data = (await response.json().catch(() => null)) as {
    service?: AdminServiceDocument
    message?: string
  } | null

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "This service could not be found." },
      { status: response.status }
    )
  }

  return NextResponse.json({
    service: data?.service ? mapAdminServiceDocument(data.service) : null,
  })
}

/**
 * Approves or rejects a pending service, or activates/deactivates an
 * approved one, via the API server. Admin only.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin()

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
  const { id } = await context.params
  const action = payload.action

  if (action !== "review" && action !== "status") {
    return NextResponse.json(
      { error: "Only review or status actions are allowed." },
      { status: 400 }
    )
  }

  const forwardedBody: Record<string, unknown> =
    action === "review"
      ? { status: payload.status }
      : { isActive: payload.isActive }

  const response = await fetch(
    `${API_BASE_URL}/admin/services/${id}/${action}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        cookie: request.headers.get("cookie") ?? "",
      },
      body: JSON.stringify(forwardedBody),
      cache: "no-store",
    }
  )

  const data = (await response.json().catch(() => null)) as {
    message?: string
  } | null

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "Failed to update this service." },
      { status: response.status }
    )
  }

  return NextResponse.json({ success: true, message: data?.message ?? null })
}

/**
 * Deletes a service via the API server. Admin only.
 */
export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params

  const response = await fetch(`${API_BASE_URL}/admin/services/${id}`, {
    method: "DELETE",
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  })

  const data = (await response.json().catch(() => null)) as {
    message?: string
  } | null

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "Failed to delete this service." },
      { status: response.status }
    )
  }

  return NextResponse.json({ success: true, message: data?.message ?? null })
}
