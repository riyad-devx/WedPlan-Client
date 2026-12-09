import { APP_HOME, isAppRole } from "@/lib/roles"

export const ROUTES = {
  home: "/",
  services: "/services",
  signIn: "/sign-in",
  signUp: "/sign-up",
  dashboard: "/dashboard",
  vendorHub: "/dashboard/vendor",
  customerBookings: "/dashboard/customer/bookings",
  customerSettings: "/dashboard/customer/settings",
  vendorSettings: "/dashboard/vendor/settings",
  adminSettings: "/dashboard/admin/settings",
} as const

export const NAV_LINKS = [
  { href: ROUTES.home, label: "Home" },
  { href: ROUTES.services, label: "Browse Services" },
] as const

export const VENDOR_NAV_LINK = {
  href: ROUTES.vendorHub,
  label: "Vendor Hub",
} as const

export const CUSTOMER_NAV_LINK = {
  href: ROUTES.customerBookings,
  label: "My Bookings",
} as const

export const ADMIN_NAV_LINK = {
  href: APP_HOME.admin,
  label: "Admin Panel",
} as const

/** Role-appropriate dashboard landing page. */
export function dashboardRouteForRole(role?: string | null) {
  return isAppRole(role) ? APP_HOME[role] : APP_HOME.customer
}

/** Role-appropriate profile settings page. */
export function settingsRouteForRole(role?: string | null) {
  if (role === "vendor") {
    return ROUTES.vendorSettings
  }

  if (role === "admin") {
    return ROUTES.adminSettings
  }

  return ROUTES.customerSettings
}

export function isActivePath(pathname: string, href: string) {
  if (href === ROUTES.home) {
    return pathname === ROUTES.home
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}
