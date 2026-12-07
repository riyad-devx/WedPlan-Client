import { ObjectId } from "mongodb"

import { db } from "./db"
import type { ServiceDocument } from "./services"

/**
 * Switches a vendor to the Premium plan. Service snapshots keep their own
 * `plan` field, so existing listings are updated as well to make the premium
 * badge effective right away. Only the plan field is touched.
 */
export async function upgradeVendorToPremium(
  vendorId: string
): Promise<boolean> {
  if (!ObjectId.isValid(vendorId)) {
    return false
  }

  const _id = new ObjectId(vendorId)
  const result = await db
    .collection("user")
    .updateOne({ _id }, { $set: { plan: "premium" } })

  if (result.matchedCount === 0) {
    return false
  }

  await db
    .collection<ServiceDocument>("services")
    .updateMany(
      { vendorId, plan: { $ne: "premium" } },
      { $set: { plan: "premium" } }
    )

  return true
}
