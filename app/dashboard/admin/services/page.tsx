import type { Metadata } from "next"

import { AdminServices } from "@/components/dashboard/admin-services"
import { SERVICE_STATUSES, type ServiceStatus } from "@/lib/services"

export const metadata: Metadata = {
  title: "Manage Services | WedPlan",
}

export default async function ManageServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>
}) {
  const { status } = await searchParams
  const initialStatus =
    typeof status === "string" &&
    (SERVICE_STATUSES as readonly string[]).includes(status)
      ? (status as ServiceStatus)
      : "all"

  return <AdminServices initialStatus={initialStatus} />
}
