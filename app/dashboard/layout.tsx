import { redirect } from "next/navigation"

import { ToastProvider } from "@/components/ui/toast"
import { getDashboardAuth } from "@/lib/dashboard-auth"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  // Blocked accounts keep a valid Better Auth session until it is revoked, so
  // the dashboard re-checks the flag on every request.
  if (auth.status === "blocked") {
    redirect("/unauthorized")
  }

  // An account without a known role used to bounce between /sign-in and a
  // dashboard; send it to the static notice page so there is no redirect loop.
  if (auth.status === "invalid-role") {
    redirect("/unauthorized")
  }

  return <ToastProvider>{children}</ToastProvider>
}
