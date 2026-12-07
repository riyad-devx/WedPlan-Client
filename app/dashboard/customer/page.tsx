import type { Metadata } from "next"

import { CustomerOverview } from "@/components/dashboard/customer-overview"

export const metadata: Metadata = {
  title: "Customer Overview | WedPlan",
}

export default function CustomerOverviewPage() {
  return <CustomerOverview />
}
