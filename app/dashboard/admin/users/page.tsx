import type { Metadata } from "next"

import { AdminUsers } from "@/components/dashboard/admin-users"
import { getSession } from "@/lib/core/server"

export const metadata: Metadata = {
  title: "Manage Users | WedPlan",
}

export default async function ManageUsersPage() {
  const session = await getSession()

  return <AdminUsers currentUserId={session?.user?.id ?? null} />
}
