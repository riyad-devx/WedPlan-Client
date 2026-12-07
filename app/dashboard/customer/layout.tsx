import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { CustomerSidebar } from "@/components/dashboard/customer-sidebar"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { auth } from "@/lib/auth"
import { APP_HOME, isAppRole } from "@/lib/roles"

export default async function CustomerDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  const role = session.user.role

  if (!isAppRole(role)) {
    redirect("/sign-in")
  }

  if (role !== "customer") {
    redirect(APP_HOME[role])
  }

  return (
    <DashboardShell sidebar={<CustomerSidebar user={session.user} />}>
      {children}
    </DashboardShell>
  )
}
