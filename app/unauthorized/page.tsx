import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { Home, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react"

import { GoBackButton } from "@/components/unauthorized/go-back-button"
import { auth } from "@/lib/auth"
import { APP_HOME, isAppRole } from "@/lib/roles"
import { getUserById } from "@/lib/users-server"

export const metadata: Metadata = {
  title: "Access Denied | WedPlan",
}

export const dynamic = "force-dynamic"

const primaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-all duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"

const secondaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background/70 px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"

/**
 * Shown when a signed-in account reaches an area its role does not include
 * (for example a customer opening an admin dashboard), and for blocked
 * accounts. Rendering is harmless on its own: every protected route still
 * re-checks the session, role and blocked flag on the server.
 */
export default async function UnauthorizedPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session ? await getUserById(session.user.id) : null
  const blocked = user?.isBlocked === true
  const role = session?.user.role
  const dashboardHref = !blocked && isAppRole(role) ? APP_HOME[role] : null

  return (
    <main className="relative isolate overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(176,141,87,0.16),transparent_55%)] dark:bg-[radial-gradient(circle_at_top,rgba(176,141,87,0.1),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 -z-10 size-[440px] -translate-x-1/2 rounded-full border border-gold/15 sm:size-[620px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 size-[360px] -translate-x-1/2 rounded-full bg-gold/[0.04] blur-3xl sm:size-[520px]"
      />

      <section className="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 py-24 text-center sm:px-8 lg:py-32">
        <div className="relative flex items-center justify-center">
          <span
            aria-hidden
            className="absolute size-40 rounded-full border border-gold/25 sm:size-48"
          />
          <span
            aria-hidden
            className="absolute size-52 rounded-full border border-dashed border-gold/15 sm:size-64"
          />
          <span className="relative grid size-24 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold-strong shadow-[0_24px_60px_-30px_rgba(176,141,87,0.55)] sm:size-28">
            <ShieldAlert aria-hidden className="size-10 sm:size-12" />
          </span>
          <span className="absolute -right-2 -bottom-1 rounded-full bg-[#722F37] px-3 py-1 font-numeric text-[0.68rem] font-semibold tracking-[0.2em] text-[#F7EFE2] uppercase shadow-lg">
            403
          </span>
        </div>

        <p className="mt-12 text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
          Access Denied
        </p>

        <h1 className="mt-4 max-w-2xl font-display text-[2.4rem] leading-[1.08] font-semibold tracking-tight text-foreground sm:text-[3.2rem]">
          {blocked ? (
            <>
              This account has been{" "}
              <span className="text-gold-strong italic">blocked</span>
            </>
          ) : (
            <>
              You don&apos;t have access to{" "}
              <span className="text-gold-strong italic">this page</span>
            </>
          )}
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {blocked
            ? "An administrator has blocked this account, so the dashboard is unavailable. If you believe this is a mistake, contact WedPlan support or sign in with a different account."
            : "This area is reserved for a different account type. You are signed in, but your role does not include this dashboard."}
        </p>

        <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
          <Link href="/" className={primaryButtonClass}>
            <Home aria-hidden className="size-4" />
            Back to Home
          </Link>

          <GoBackButton />

          {dashboardHref ? (
            <Link href={dashboardHref} className={secondaryButtonClass}>
              <LayoutDashboard aria-hidden className="size-4" />
              Go to Dashboard
            </Link>
          ) : (
            <Link href="/sign-in" className={secondaryButtonClass}>
              <LogIn aria-hidden className="size-4" />
              Sign In
            </Link>
          )}
        </div>

        {session ? (
          <p className="mt-8 text-xs text-muted-foreground">
            Signed in as{" "}
            <span className="font-medium text-foreground">
              {session.user.email}
            </span>
          </p>
        ) : (
          <p className="mt-8 text-xs text-muted-foreground">
            Not signed in yet? Sign in to continue to your dashboard.
          </p>
        )}
      </section>
    </main>
  )
}
