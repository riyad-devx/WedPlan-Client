export const APP_ROLES = ["customer", "vendor", "admin"] as const

export type AppRole = (typeof APP_ROLES)[number]

export const PUBLIC_ROLES = ["customer", "vendor"] as const

export type PublicRole = (typeof PUBLIC_ROLES)[number]

export const DEFAULT_PUBLIC_ROLE: PublicRole = "customer"

export const ROLE_COOKIE = "wedplan_signup_role"

export const APP_HOME: Record<AppRole, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
}

export function isAppRole(value: unknown): value is AppRole {
  return (
    typeof value === "string" &&
    (APP_ROLES as readonly string[]).includes(value)
  )
}

export function isPublicRole(value: unknown): value is PublicRole {
  return (
    typeof value === "string" &&
    (PUBLIC_ROLES as readonly string[]).includes(value)
  )
}
