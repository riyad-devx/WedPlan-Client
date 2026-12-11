import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/require-admin"
import { API_BASE_URL } from "@/lib/config/api"
import { getOrRefreshJwtToken } from "@/lib/core/server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Lists user accounts for the admin console via the API server. Supports an
 * optional case insensitive `search` (name or email) and an optional `role`
 * filter. Admin only.
 */
export async function GET(request: Request) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { searchParams } = new URL(request.url)
  const url = new URL(`${API_BASE_URL}/admin/users`)

  const search = searchParams.get("search")
  const role = searchParams.get("role")
  const page = searchParams.get("page")
  const limit = searchParams.get("limit")

  if (search) {
    url.searchParams.set("search", search)
  }

  if (role) {
    url.searchParams.set("role", role)
  }

  if (page) {
    url.searchParams.set("page", page)
  }

  if (limit) {
    url.searchParams.set("limit", limit)
  }

  const jwt = await getOrRefreshJwtToken()

  if (!jwt) {
    return NextResponse.json(
      { error: "Please sign in to continue." },
      { status: 401 }
    )
  }

  let response: Response
  try {
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${jwt}` },
      cache: "no-store",
    })
  } catch {
    return NextResponse.json(
      { error: "The API server could not be reached. Please try again." },
      { status: 502 }
    )
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "Failed to load users." },
      { status: response.status }
    )
  }

  return NextResponse.json(data)
}
