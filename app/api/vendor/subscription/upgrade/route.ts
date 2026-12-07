import { NextResponse } from "next/server"

import { requireVendor } from "@/lib/require-vendor"
import type { VendorPlan } from "@/lib/plans"
import { upgradeVendorToPremium } from "@/lib/vendor-subscription-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Upgrades the signed-in vendor to Premium. There is no payment provider in
 * this project, so the plan switch is applied directly to the account.
 */
export async function POST() {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const upgraded = await upgradeVendorToPremium(auth.vendorId)

  if (!upgraded) {
    return NextResponse.json(
      { error: "This vendor account could not be found." },
      { status: 404 }
    )
  }

  const plan: VendorPlan = "premium"

  return NextResponse.json({ plan })
}
