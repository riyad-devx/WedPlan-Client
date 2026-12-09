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
  /** Database `user.plan` value; null when the account has no plan field. */
  plan: "free" | "premium" | null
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
