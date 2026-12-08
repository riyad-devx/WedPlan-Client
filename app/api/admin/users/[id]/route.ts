import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/require-admin"
import { API_BASE_URL } from "@/lib/config/api"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

/**
 * Returns a single user account for the admin console via the API server.
 * Admin only.
 */
export async function GET(request: Request, context: RouteContext) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params

  const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "This user could not be found." },
      { status: response.status }
    )
  }

  return NextResponse.json(data)
}

/**
 * Blocks or unblocks a user via the API server. Admin only and never for the
 * acting admin themselves.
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

  const action = payload.action

  if (action !== "block" && action !== "unblock") {
    return NextResponse.json(
      { error: "Only block or unblock actions are allowed." },
      { status: 400 }
    )
  }

  const { id } = await context.params

  const response = await fetch(`${API_BASE_URL}/admin/users/${id}/${action}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      cookie: request.headers.get("cookie") ?? "",
    },
    cache: "no-store",
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "Failed to update this user." },
      { status: response.status }
    )
  }

  return NextResponse.json(data)
}
