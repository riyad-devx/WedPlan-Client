import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { VendorSidebar } from "@/components/dashboard/vendor-sidebar"
import { getDashboardAuth } from "@/lib/dashboard-auth"

export default async function VendorDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  // Blocked vendors lose dashboard access immediately, even mid-session.
  if (auth.status === "blocked" || auth.status === "invalid-role") {
    redirect("/unauthorized")
  }

  // A signed-in account with the wrong role sees the 403 page instead of
  // being silently redirected into a dashboard it did not ask for.
  if (auth.role !== "vendor") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell sidebar={<VendorSidebar user={auth.session.user} />}>
      {children}
    </DashboardShell>
  )
}
