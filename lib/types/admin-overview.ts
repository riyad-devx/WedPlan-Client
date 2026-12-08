/** Live counts shown on the admin dashboard overview. */
export type AdminOverviewStats = {
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  totalServices: number
  pendingServices: number
  totalTransactions: number
}

export type AdminOverviewResponse = {
  stats: AdminOverviewStats
  generatedAt: string
}
