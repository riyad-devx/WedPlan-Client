import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "./auth"

export type VendorAuthResult =
  | { vendorId: string; error?: never }
  | { vendorId?: never; error: NextResponse }

/** Ensures the request comes from a signed-in vendor and returns their id. */
export async function requireVendor(): Promise<VendorAuthResult> {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Please sign in to manage your services." },
        { status: 401 }
      ),
    }
  }

  if (session.user.role !== "vendor") {
    return {
      error: NextResponse.json(
        { error: "Only vendor accounts can manage services." },
        { status: 403 }
      ),
    }
  }

  return { vendorId: session.user.id }
}
