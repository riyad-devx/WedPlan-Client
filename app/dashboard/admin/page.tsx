import type { Metadata } from "next"

import { AdminOverview } from "@/components/dashboard/admin-overview"

export const metadata: Metadata = {
  title: "Admin Overview | WedPlan",
}

export default function AdminOverviewPage() {
  return <AdminOverview />
}
