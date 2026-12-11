import "server-only"

type Bucket = {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

/** Keeps the in-memory map from growing without bound. */
const MAX_BUCKETS = 5000

export type RateLimitResult =
  { ok: true; retryAfter: 0 } | { ok: false; retryAfter: number }

/**
 * Small fixed-window rate limiter for the route handlers that call paid or
 * abuse-prone services (image hosting, booking and service creation).
 *
 * It lives in memory on purpose: the app runs as a single Next.js server, and
 * this is a safety net rather than a distributed quota. Keys are derived from
 * the authenticated user id wherever possible, so unrelated users are never
 * penalised for each other.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now()

  if (buckets.size > MAX_BUCKETS) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(bucketKey)
      }
    }
  }

  const current = buckets.get(key)

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfter: 0 }
  }

  if (current.count >= limit) {
    return {
      ok: false,
      retryAfter: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    }
  }

  current.count += 1
  return { ok: true, retryAfter: 0 }
}
