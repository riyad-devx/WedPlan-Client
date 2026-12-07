import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { VendorSubscription } from "@/components/dashboard/vendor-subscription"
import { auth, db } from "@/lib/auth"
import { normalizeVendorPlan } from "@/lib/plans"
import { APP_HOME, isAppRole } from "@/lib/roles"
import { ACTIVE_SERVICE_STATUSES, type ServiceDocument } from "@/lib/services"

export const metadata: Metadata = {
  title: "Subscription | WedPlan",
}

export default async function SubscriptionPage() {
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

  // Counts exactly what the free plan limit counts (pending + approved).
  const activeCount = await db
    .collection<ServiceDocument>("services")
    .countDocuments({
      vendorId: session.user.id,
      status: { $in: ACTIVE_SERVICE_STATUSES },
    })

  return (
    <VendorSubscription
      currentPlan={normalizeVendorPlan(session.user.plan)}
      activeCount={activeCount}
    />
  )
}
