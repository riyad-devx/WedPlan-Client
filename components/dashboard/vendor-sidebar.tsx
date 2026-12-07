"use client"

import {
  CirclePlus,
  CreditCard,
  Inbox,
  LayoutDashboard,
  Settings,
  Store,
} from "lucide-react"

import {
  DashboardSidebar,
  type DashboardNavItem,
  type DashboardUser,
} from "./dashboard-sidebar"

const items: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
  { label: "My Services", href: "/dashboard/vendor/my-services", icon: Store },
  {
    label: "Add Service",
    href: "/dashboard/vendor/add-service",
    icon: CirclePlus,
  },
  {
    label: "Booking Requests",
    href: "/dashboard/vendor/booking-requests",
    icon: Inbox,
  },
  {
    label: "Subscription",
    href: "/dashboard/vendor/subscription",
    icon: CreditCard,
  },
  {
    label: "Profile Settings",
    href: "/dashboard/vendor/settings",
    icon: Settings,
  },
]

export function VendorSidebar({ user }: { user: DashboardUser }) {
  return (
    <DashboardSidebar
      role="vendor"
      portalName="Vendor Portal"
      user={user}
      items={items}
    />
  )
}
