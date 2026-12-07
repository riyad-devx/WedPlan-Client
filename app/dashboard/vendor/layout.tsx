import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { VendorSidebar } from "@/components/dashboard/vendor-sidebar"
import { auth } from "@/lib/auth"
import { APP_HOME, isAppRole } from "@/lib/roles"

export default async function VendorDashboardLayout({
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

  if (role !== "vendor") {
    redirect(APP_HOME[role])
  }

  return (
    <DashboardShell sidebar={<VendorSidebar user={session.user} />}>
      {children}
    </DashboardShell>
  )
}
