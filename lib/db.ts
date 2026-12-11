import { MongoClient } from "mongodb"

const databaseUrl =
  process.env.BETTER_AUTH_DB_URL?.replace(/^MONGODB_URI=/, "") ||
  "mongodb://localhost:27017/database"

const globalForMongo = globalThis as typeof globalThis & {
  __wedplanMongoClient?: MongoClient
}

/**
 * One client per process in every environment, including Vercel serverless:
 * warm function instances and Next.js module re-evaluations reuse the same
 * connection pool instead of opening a new one each time.
 */
export const client =
  globalForMongo.__wedplanMongoClient ??
  new MongoClient(databaseUrl, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
  })

globalForMongo.__wedplanMongoClient = client

export const db = client.db("wedplandb")
