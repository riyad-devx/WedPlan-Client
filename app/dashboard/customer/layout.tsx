import { redirect } from "next/navigation"

import { CustomerSidebar } from "@/components/dashboard/customer-sidebar"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardAuth } from "@/lib/dashboard-auth"

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  // Blocked customers lose dashboard access immediately, even mid-session.
  if (auth.status === "blocked" || auth.status === "invalid-role") {
    redirect("/unauthorized")
  }

  // A signed-in account with the wrong role sees the 403 page instead of
  // being silently redirected into a dashboard it did not ask for.
  if (auth.role !== "customer") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell sidebar={<CustomerSidebar user={auth.session.user} />}>
      {children}
    </DashboardShell>
  )
}
