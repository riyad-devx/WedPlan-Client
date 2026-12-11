import "server-only"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth, JWT_COOKIE_NAME, jwtCookieOptions } from "@/lib/auth"

/**
 * Returns the Better Auth session for the current server request, or null when
 * the request is unauthenticated.
 *
 * This is the single entry point for server-side authentication. Route guards
 * such as `requireVendor()` build on it so session lookup is never duplicated
 * across API routes.
 */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

/**
 * Reads the short-lived JWT that the Better Auth JWT plugin stores in the
 * HttpOnly `wedplan.jwt` cookie. The value never reaches browser JavaScript: it
 * is only read here, on the server, and forwarded to the API server as a
 * bearer token.
 */
export async function getJwtToken(): Promise<string | null> {
  const cookieStore = await cookies()

  return cookieStore.get(JWT_COOKIE_NAME)?.value ?? null
}

/**
 * Builds the `Authorization` header value for the API server, or null when the
 * browser has no JWT cookie yet.
 */
export async function getJwtAuthorizationHeader(): Promise<string | null> {
  const token = await getJwtToken()

  return token ? `Bearer ${token}` : null
}

/**
 * Returns the JWT payload without verifying its signature.
 *
 * The signature is always verified by the API server. This only checks the
 * local `exp` claim so a stale cookie can be refreshed instead of being sent
 * and rejected.
 */
function isJwtExpired(token: string): boolean {
  const [, payload] = token.split(".")

  if (!payload) {
    return true
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { exp?: unknown }

    return typeof decoded.exp !== "number" || decoded.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

/**
 * Returns a usable JWT for the current session. When the cookie is missing or
 * its `exp` has passed, a new token is minted through the Better Auth JWT
 * endpoint (the same endpoint that signs in a normal token) and written back to
 * the HttpOnly cookie.
 *
 * Only call this from Route Handlers, where cookies are mutable.
 */
export async function getOrRefreshJwtToken(): Promise<string | null> {
  const existing = await getJwtToken()

  if (existing && !isJwtExpired(existing)) {
    return existing
  }

  const session = await getSession()

  if (!session) {
    return null
  }

  try {
    const { token } = await auth.api.getToken({
      headers: await headers(),
    })

    if (!token) {
      return null
    }

    const cookieStore = await cookies()
    cookieStore.set(JWT_COOKIE_NAME, token, jwtCookieOptions)

    return token
  } catch (error) {
    console.error("Failed to refresh the wedplan.jwt cookie", error)

    return null
  }
}

/**
 * Returns the JWT from the HttpOnly cookie, or redirects to the unauthorized
 * page when it is missing. Prefer `getOrRefreshJwtToken()` from Route Handlers
 * so a stale cookie can be refreshed first.
 */
export const getToken = async () => {
  const token = await getJwtToken()

  if (!token) {
    redirect("Unauthorized")
  }

  return token
}

export const authFetch = async (api: string) => {
  const token = await getToken()

  return fetch(api, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export const requireRole = async (role: string) => {
  const session = await getSession()

  if (!session || session.user.role !== role) {
    throw new Error("Unauthorized")
  }

  return session
}
