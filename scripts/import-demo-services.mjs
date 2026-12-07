import fs from "node:fs"
import { MongoClient } from "mongodb"

const DB_NAME = "wedplandb"

function readEnv() {
  const envRaw = fs.readFileSync(".env", "utf8")
  const env = Object.fromEntries(
    envRaw
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const i = line.indexOf("=")
        return [line.slice(0, i), line.slice(i + 1)]
      }),
  )
  return env
}

async function main() {
  const env = readEnv()
  const uri = (env.BETTER_AUTH_DB_URL || "").replace(/^MONGODB_URI=/, "")
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(DB_NAME)
  const servicesCollection = db.collection("services")

  const imported = JSON.parse(
    fs.readFileSync("scripts/demo-import.json", "utf8"),
  )

  const demoTitles = [...new Set(imported.map((service) => service.title))]
  const deleteResult = await servicesCollection.deleteMany({
    title: { $in: demoTitles },
  })

  const now = new Date()
  const documents = imported.map((service) => ({
    title: service.title,
    category: service.category,
    description: service.description,
    price: service.price,
    location: service.location,
    images: service.images ?? [],
    coverImage: service.coverImage ?? service.images?.[0] ?? null,
    vendorId: service.vendorId ?? "",
    vendorName: service.vendorName ?? "",
    vendorEmail: service.vendorEmail ?? "",
    ownerEmail: service.ownerEmail ?? "",
    status: service.status,
    plan: service.plan,
    isActive: service.isActive,
    createdAt: service.createdAt ? new Date(service.createdAt) : now,
    updatedAt: service.updatedAt ? new Date(service.updatedAt) : now,
  }))

  const insertResult = await servicesCollection.insertMany(documents)

  console.log("import complete")
  console.log("services deleted:", deleteResult.deletedCount)
  console.log("services inserted:", insertResult.insertedCount)
  console.log("titles imported:", demoTitles.length)

  await client.close()
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
