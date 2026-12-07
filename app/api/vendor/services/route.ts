import { NextResponse } from "next/server"

import { requireVendor } from "@/lib/require-vendor"
import type { ServiceListResponse } from "@/lib/types/service"
import { listVendorServices } from "@/lib/vendor-services-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Lists only the signed-in vendor's services. */
export async function GET() {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const services = await listVendorServices(auth.vendorId)
  const response: ServiceListResponse = { services }

  return NextResponse.json(response)
}
