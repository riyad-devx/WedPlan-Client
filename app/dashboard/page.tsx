import { redirect } from "next/navigation"

import { getDashboardAuth } from "@/lib/dashboard-auth"
import { APP_HOME } from "@/lib/roles"

/**
 * Dashboard index. There is no shared dashboard screen: every signed-in user
 * is sent to the dashboard that matches their role, which also makes the
 * footer "Dashboard" link work instead of returning a 404.
 */
export default async function DashboardIndexPage() {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  if (auth.status !== "ok") {
    redirect("/unauthorized")
  }

  redirect(APP_HOME[auth.role])
}
