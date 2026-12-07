"use client"

import { CalendarDays, LayoutDashboard, Settings } from "lucide-react"

import {
  DashboardSidebar,
  type DashboardNavItem,
  type DashboardUser,
} from "./dashboard-sidebar"

const items: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
  {
    label: "My Bookings",
    href: "/dashboard/customer/bookings",
    icon: CalendarDays,
  },
  {
    label: "Profile Settings",
    href: "/dashboard/customer/settings",
    icon: Settings,
  },
]

export function CustomerSidebar({ user }: { user: DashboardUser }) {
  return (
    <DashboardSidebar
      role="customer"
      portalName="Customer Portal"
      user={user}
      items={items}
    />
  )
}
