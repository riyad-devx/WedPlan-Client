import type { Metadata } from "next"

import { VendorServices } from "@/components/dashboard/vendor-services"

export const metadata: Metadata = {
  title: "My Services | WedPlan",
}

export default function MyServicesPage() {
  return <VendorServices />
}
