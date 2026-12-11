"use client"

import * as React from "react"

/**
 * Minimal <img> wrapper that swaps to a caller-provided fallback when the
 * source is empty or fails to load (broken external URL, offline host...).
 * The fallback is rendered in the same box, so layouts never shift.
 */
export function SafeImage({
  src,
  alt,
  className,
  fallback,
}: {
  src?: string | null
  alt: string
  className?: string
  fallback: React.ReactNode
}) {
  const resolved = src?.trim() ?? ""
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null)

  // A new source gets a fresh chance even after an earlier one failed.
  const showImage = Boolean(resolved) && failedSrc !== resolved

  if (!showImage) {
    return <>{fallback}</>
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      className={className}
      onError={() => setFailedSrc(resolved)}
    />
  )
}
