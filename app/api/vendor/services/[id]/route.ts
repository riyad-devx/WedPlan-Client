import { NextResponse } from "next/server"

import { requireVendor } from "@/lib/require-vendor"
import { validateServiceInput } from "@/lib/services"
import type { Service } from "@/lib/types/service"
import {
  deleteVendorService,
  getVendorService,
  updateVendorService,
} from "@/lib/vendor-services-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type RouteContext = {
  params: Promise<{ id: string }>
}

const DETAIL_FIELDS = [
  "name",
  "category",
  "description",
  "price",
  "location",
  "images",
] as const

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params
  const service = await getVendorService(id, auth.vendorId)

  if (!service) {
    return NextResponse.json(
      { error: "This service could not be found." },
      { status: 404 }
    )
  }

  return NextResponse.json({ service } satisfies { service: Service })
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "The submitted form could not be read." },
      { status: 400 }
    )
  }

  const payload =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {}
  const { id } = await context.params

  const hasDetails = DETAIL_FIELDS.some((field) => field in payload)
  const hasAvailability = typeof payload.isActive === "boolean"

  // Availability is toggled on its own; any other field means a full edit.
  if (hasAvailability && !hasDetails) {
    const service = await updateVendorService(id, auth.vendorId, {
      kind: "availability",
      isActive: payload.isActive as boolean,
    })

    if (!service) {
      return NextResponse.json(
        { error: "This service could not be found." },
        { status: 404 }
      )
    }

    return NextResponse.json({ service } satisfies { service: Service })
  }

  if (!hasDetails) {
    return NextResponse.json(
      { error: "No changes were provided." },
      { status: 400 }
    )
  }

  const { errors, value } = validateServiceInput(payload)

  if (!value) {
    return NextResponse.json(
      { error: "Please check the form and try again.", errors },
      { status: 400 }
    )
  }

  const service = await updateVendorService(id, auth.vendorId, {
    kind: "details",
    input: value,
  })

  if (!service) {
    return NextResponse.json(
      { error: "This service could not be found." },
      { status: 404 }
    )
  }

  return NextResponse.json({ service } satisfies { service: Service })
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireVendor()

  if (auth.error) {
    return auth.error
  }

  const { id } = await context.params
  const deleted = await deleteVendorService(id, auth.vendorId)

  if (!deleted) {
    return NextResponse.json(
      { error: "This service could not be found." },
      { status: 404 }
    )
  }

  return NextResponse.json({ ok: true })
}
