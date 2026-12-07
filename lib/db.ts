import { MongoClient } from "mongodb"

const databaseUrl =
  process.env.BETTER_AUTH_DB_URL?.replace(/^MONGODB_URI=/, "") ||
  "mongodb://localhost:27017/database"

const globalForMongo = globalThis as typeof globalThis & {
  __wedplanMongoClient?: MongoClient
}

export const client =
  globalForMongo.__wedplanMongoClient ?? new MongoClient(databaseUrl)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__wedplanMongoClient = client
}

export const db = client.db("wedplandb")
