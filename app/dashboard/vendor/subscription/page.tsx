import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ObjectId } from "mongodb"

import {
  VendorSubscription,
  type CheckoutStatus,
} from "@/components/dashboard/vendor-subscription"
import { auth, db } from "@/lib/auth"
import { normalizeVendorPlan } from "@/lib/plans"
import { APP_HOME, isAppRole } from "@/lib/roles"
import { ACTIVE_SERVICE_STATUSES, type ServiceDocument } from "@/lib/services"

export const metadata: Metadata = {
  title: "Subscription | WedPlan",
}

const CHECKOUT_STATUSES: CheckoutStatus[] = [
  "success",
  "already",
  "cancelled",
  "error",
]

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string | string[] }>
}) {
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

  const params = await searchParams
  const checkoutParam =
    typeof params.checkout === "string" ? params.checkout : ""
  const checkoutStatus = CHECKOUT_STATUSES.includes(
    checkoutParam as CheckoutStatus
  )
    ? (checkoutParam as CheckoutStatus)
    : null

  // Read the plan from the database (not the session cookie) because the
  // Stripe success flow updates it just before this page is rendered. The
  // count matches exactly what the free plan limit counts.
  const [account, activeCount] = await Promise.all([
    ObjectId.isValid(session.user.id)
      ? db
          .collection("user")
          .findOne(
            { _id: new ObjectId(session.user.id) },
            { projection: { plan: 1 } }
          )
      : null,
    db.collection<ServiceDocument>("services").countDocuments({
      vendorId: session.user.id,
      status: { $in: ACTIVE_SERVICE_STATUSES },
    }),
  ])

  return (
    <VendorSubscription
      currentPlan={normalizeVendorPlan(account?.plan)}
      activeCount={activeCount}
      checkoutStatus={checkoutStatus}
    />
  )
}
