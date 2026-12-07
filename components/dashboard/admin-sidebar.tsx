"use client"

import { LayoutDashboard, ReceiptText, Users, Wrench } from "lucide-react"

import {
  DashboardSidebar,
  type DashboardNavItem,
  type DashboardUser,
} from "./dashboard-sidebar"

const items: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  {
    label: "Manage Services",
    href: "/dashboard/admin/services",
    icon: Wrench,
  },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: ReceiptText,
  },
]

export function AdminSidebar({ user }: { user: DashboardUser }) {
  return (
    <DashboardSidebar
      role="admin"
      portalName="Admin Console"
      user={user}
      items={items}
    />
  )
}
