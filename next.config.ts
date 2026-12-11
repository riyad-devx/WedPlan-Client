import type { NextConfig } from "next"

/**
 * Baseline security headers for every response. A strict Content-Security-Policy
 * is intentionally omitted because the app relies on Next.js inline runtime,
 * Google sign-in and ImgBB-hosted images; the headers below are safe to apply
 * globally without changing that behaviour.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
