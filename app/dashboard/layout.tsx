import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { ToastProvider } from "@/components/ui/toast"
import { auth } from "@/lib/auth"
import { isAppRole } from "@/lib/roles"

export default async function DashboardLayout({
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

  if (role !== "customer" && role !== "vendor" && role !== "admin") {
    redirect("/sign-in")
  }

  return <ToastProvider>{children}</ToastProvider>
}
