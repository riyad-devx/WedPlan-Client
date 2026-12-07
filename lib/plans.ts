export const VENDOR_PLANS = ["free", "premium"] as const

export type VendorPlan = (typeof VENDOR_PLANS)[number]

export const DEFAULT_VENDOR_PLAN: VendorPlan = "free"

export const FREE_SERVICE_LIMIT = 3

export function normalizeVendorPlan(value: unknown): VendorPlan {
  return value === "premium" ? "premium" : DEFAULT_VENDOR_PLAN
}
