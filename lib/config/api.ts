/**
 * Origin of this Next.js app. Route handlers under `/api` are served by this
 * app itself, so they must be resolved against the app origin — not against
 * `NEXT_PUBLIC_API_URL`, which points at the external API host.
 */
const APP_ORIGIN = (
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.BETTER_AUTH_URL ??
  "http://localhost:3000"
)
  .trim()
  .replace(/\/+$/, "")

/** Origin of the external API server, used for non-`/api` paths. */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? APP_ORIGIN)
  .trim()
  .replace(/\/+$/, "")

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`

  if (normalizedPath === "/api" || normalizedPath.startsWith("/api/")) {
    // In the browser a relative URL keeps the request same-origin; server
    // components and route handlers need an absolute URL.
    return typeof window === "undefined"
      ? `${APP_ORIGIN}${normalizedPath}`
      : normalizedPath
  }

  return `${API_BASE_URL}${normalizedPath}`
}
