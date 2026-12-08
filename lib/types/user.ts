import type { AppRole } from "@/lib/roles"

export const APP_USER_ROLES: AppRole[] = ["customer", "vendor", "admin"]

export type UserStatus = "active" | "blocked"

/** Safe user shape returned to the admin console. Never exposes credentials or tokens. */
export type UserRecord = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  role: AppRole
  isBlocked: boolean
  businessName?: string | null
  plan?: string | null
  subscriptionPlan?: string | null
  subscriptionExpiresAt?: string | null
  createdAt: string
}

export type UserListResponse = {
  users: UserRecord[]
  totalUsers?: number
  currentPage?: number
  totalPages?: number
}

export type UserResponse = {
  user: UserRecord
}
