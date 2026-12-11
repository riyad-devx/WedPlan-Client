import { redirect } from "next/navigation"

import { getDashboardAuth } from "@/lib/dashboard-auth"
import { APP_HOME } from "@/lib/roles"

/**
 * Legacy placeholder route. It holds no data of its own, so instead of keeping
 * an unprotected page under the dashboard it now sends each signed-in user to
 * the services screen that matches their role.
 */
export default async function ServicesPage() {
  const auth = await getDashboardAuth()

  if (auth.status === "unauthenticated") {
    redirect("/sign-in")
  }

  if (auth.status !== "ok") {
    redirect("/unauthorized")
  }

  redirect(APP_HOME[auth.role])
}
