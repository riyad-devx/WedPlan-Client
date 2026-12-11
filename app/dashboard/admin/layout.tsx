import { redirect } from "next/navigation"

import { AdminSidebar } from "@/components/dashboard/admin-sidebar"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardAuth } from "@/lib/dashboard-auth"

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  // Blocked admins must not reach the console even with a still-valid session.
  if (auth.status === "blocked" || auth.status === "invalid-role") {
    redirect("/unauthorized")
  }

  // A signed-in account with the wrong role sees the 403 page instead of
  // being silently redirected into a dashboard it did not ask for.
  if (auth.role !== "admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell sidebar={<AdminSidebar user={auth.session.user} />}>
      {children}
    </DashboardShell>
  )
}
