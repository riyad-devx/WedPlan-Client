import { NextResponse } from "next/server"

import { getSession } from "./core/server"

export type AdminAuthResult =
  { adminId: string; error?: never } | { adminId?: never; error: NextResponse }

/**
 * Ensures the request comes from a signed-in admin. Used by the admin-only
 * user management endpoints so the console stays unreachable for anyone but
 * admins, even though the UI hides these screens for other roles.
 */
export async function requireAdmin(): Promise<AdminAuthResult> {
  const session = await getSession()

  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Please sign in to manage users." },
        { status: 401 }
      ),
    }
  }

  if (session.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { error: "Only admin accounts can manage users." },
        { status: 403 }
      ),
    }
  }

  return { adminId: session.user.id }
}
