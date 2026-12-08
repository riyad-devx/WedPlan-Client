import { db } from "./db"
import { TRANSACTIONS_COLLECTION } from "./transactions"
import type { AdminOverviewStats } from "./types/admin-overview"

const USERS_COLLECTION = "user"
const SERVICES_COLLECTION = "services"

/**
 * Reads the live admin dashboard counts straight from the existing MongoDB
 * collections. Counts are computed by the database, so no user, service, or
 * payment document is ever loaded into memory or sent to the client.
 */
export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const users = db.collection(USERS_COLLECTION)
  const services = db.collection(SERVICES_COLLECTION)
  const transactions = db.collection(TRANSACTIONS_COLLECTION)

  const [
    totalUsers,
    totalVendors,
    totalCustomers,
    totalServices,
    pendingServices,
    totalTransactions,
  ] = await Promise.all([
    users.countDocuments({}),
    users.countDocuments({ role: "vendor" }),
    users.countDocuments({ role: "customer" }),
    services.countDocuments({}),
    services.countDocuments({ status: "pending" }),
    transactions.countDocuments({}),
  ])

  return {
    totalUsers,
    totalVendors,
    totalCustomers,
    totalServices,
    pendingServices,
    totalTransactions,
  }
}
