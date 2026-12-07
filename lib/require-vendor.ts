import { NextResponse } from "next/server"

import { getSession } from "./core/server"

export type VendorAuthResult =
  | { vendorId: string; vendorEmail: string; error?: never }
  | { vendorId?: never; vendorEmail?: never; error: NextResponse }

/** Ensures the request comes from a signed-in vendor and returns their id. */
export async function requireVendor(): Promise<VendorAuthResult> {
  const session = await getSession()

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

  return { vendorId: session.user.id, vendorEmail: session.user.email }
}
