import { NextResponse } from "next/server"

import { getAdminOverviewStats } from "@/lib/admin-overview-server"
import { requireAdmin } from "@/lib/require-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Returns live dashboard counts for the admin overview. Admin only — the
 * numbers are aggregate `countDocuments` results, never raw documents.
 */
export async function GET() {
  const auth = await requireAdmin()

  if (auth.error) {
    return auth.error
  }

  try {
    const stats = await getAdminOverviewStats()

    return NextResponse.json(
      { stats, generatedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("Admin overview statistics error:", error)

    return NextResponse.json(
      { error: "Failed to load admin overview statistics." },
      { status: 500 }
    )
  }
}
