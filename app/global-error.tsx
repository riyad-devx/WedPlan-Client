"use client"

import * as React from "react"

/**
 * Last-resort boundary: it replaces the root layout, so it must render its
 * own <html> and <body>. Only errors thrown inside the root layout itself
 * reach this file; ordinary page errors are handled by app/error.tsx.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F7EFE2",
          color: "#2a2622",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <main style={{ maxWidth: "34rem" }}>
          <p
            style={{
              margin: 0,
              fontSize: "0.68rem",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              color: "#8a6a3a",
              fontWeight: 600,
            }}
          >
            WedPlan
          </p>
          <h1
            style={{
              margin: "1rem 0 0",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "2.2rem",
              lineHeight: 1.1,
              fontWeight: 600,
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: "1rem 0 0",
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#5c554d",
            }}
          >
            The application could not start this page. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "2rem",
              height: "2.75rem",
              padding: "0 1.5rem",
              borderRadius: "0.75rem",
              border: "none",
              background: "#722F37",
              color: "#F7EFE2",
              fontSize: "0.7rem",
              fontWeight: 600,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
          {error.digest ? (
            <p
              style={{
                marginTop: "1.5rem",
                fontSize: "0.75rem",
                color: "#7a746c",
                fontFamily: "monospace",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  )
}
