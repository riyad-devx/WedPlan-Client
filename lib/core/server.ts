import "server-only"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"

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
