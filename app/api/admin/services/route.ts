import { NextResponse } from "next/server"

import { requireAdmin } from "@/lib/require-admin"
import { API_BASE_URL } from "@/lib/config/api"
import { getOrRefreshJwtToken } from "@/lib/core/server"
import {
  mapAdminServiceDocument,
  type AdminServiceDocument,
} from "@/lib/admin-services-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Lists services for the admin console via the API server. Supports an
 * optional `search` (title, vendor, or location), `category`, `status`,
 * `isActive` filter and pagination. Admin only.
 */
export async function GET(request: Request) {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  const { searchParams } = new URL(request.url)
  const url = new URL(`${API_BASE_URL}/admin/services`)

  const search = searchParams.get("search")
  const category = searchParams.get("category")
  const status = searchParams.get("status")
  const isActive = searchParams.get("isActive")
  const page = searchParams.get("page")
  const limit = searchParams.get("limit")

  if (search) {
    url.searchParams.set("search", search)
  }

  if (category) {
    url.searchParams.set("category", category)
  }

  if (status) {
    url.searchParams.set("status", status)
  }

  if (isActive) {
    url.searchParams.set("isActive", isActive)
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

  const data = (await response.json().catch(() => null)) as {
    services?: AdminServiceDocument[]
    totalServices?: number
    currentPage?: number
    totalPages?: number
    message?: string
  } | null

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.message ?? "Failed to load services." },
      { status: response.status }
    )
  }

  return NextResponse.json({
    services: (data?.services ?? []).map(mapAdminServiceDocument),
    totalServices: data?.totalServices ?? 0,
    currentPage: data?.currentPage ?? 1,
    totalPages: data?.totalPages ?? 1,
  })
}
