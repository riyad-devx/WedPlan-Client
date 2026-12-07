import { headers } from "next/headers"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"
import { APP_HOME, ROLE_COOKIE, isAppRole } from "@/lib/roles"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  const role = session?.user?.role
  const target = session
    ? isAppRole(role)
      ? APP_HOME[role]
      : APP_HOME.customer
    : "/sign-in"
  const response = NextResponse.redirect(new URL(target, request.url))

  response.cookies.set(ROLE_COOKIE, "", {
    path: "/",
    maxAge: 0,
  })

  return response
}
