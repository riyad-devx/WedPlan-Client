import { MongoClient } from "mongodb"
import fs from "node:fs"

/**
 * Assigns one unique, verified-working Unsplash image per demo service.
 * Only the `images` and `coverImage` fields are updated — every other field
 * on the existing MongoDB documents is left untouched.
 */

const IMAGE_PARAMS = "auto=format&fit=crop&w=1200&q=80"

/** title -> Unsplash photo id (chosen to match the service category). */
const IMAGE_BY_TITLE = {
  "Wedding Stage Florals": "photo-1519225421980-715cb0215aed",
  "Bridal Dress and Styling": "photo-1595777457583-95e059d581b8",
  "Bridal Henna and Makeup": "photo-1596484552834-6a58f850e0a1",
  "Bridal Makeup and Hair": "photo-1487412947147-5cebf100ffc2",
  "Wedding Transportation and Luxury Van": "photo-1549317661-bd32c8ce0db2",
  "Islamic Wedding Catering": "photo-1555244162-803834f70033",
  "Royal Wedding Dinner Service": "photo-1414235077428-338989a2e8c0",
  "Wedding Bengali Cuisine Buffet": "photo-1504674900247-0877df9cc836",
  "Wedding Music and DJ Setup": "photo-1470225620780-dba8ba36b745",
  "Wedding Photography with Backup Coverage": "photo-1511285560929-80b456fea0bc",
  "Wedding Videography Highlights": "photo-1492691527719-9d1e07e534b4",
  "Floral Wall and Mandap Decor": "photo-1520854221256-17451cc331bf",
  "Bridal Flower Aisle": "photo-1487530811176-3780de880c2d",
  "Wedding Cake and Desserts": "photo-1578985545062-69928b1d9587",
  "Wedding Day Coordination": "photo-1521737604893-d14cc237f11d",
  "Riverside Wedding Venue": "photo-1519167758481-83f550bb49b3",
  "Wedding Invitations & Stationery": "photo-1607190074257-dd4b7af0309f",
  "Royal Wedding Decoration": "photo-1523438885200-e635ba2c371e",
  "Cinematic Wedding Films": "photo-1579632652768-6cb9dcf85912",
  "Wedding Event Planning": "photo-1511795409834-ef04bbd61622",
  "Wedding Photography Drone Coverage": "photo-1502920917128-1aa500764cbd",
  "Intimate Wedding Videography": "photo-1485846234645-a62644f84728",
  "Full Day Wedding Photography": "photo-1519741497674-611481863552",
}

function imageUrl(photoId) {
  return `https://images.unsplash.com/${photoId}?${IMAGE_PARAMS}`
}

async function isWorking(url) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    })
    const contentType = response.headers.get("content-type") ?? ""
    return response.ok && contentType.startsWith("image/")
  } catch {
    return false
  }
}

const ids = Object.values(IMAGE_BY_TITLE)
const uniqueIds = new Set(ids)
if (uniqueIds.size !== ids.length) {
  throw new Error("Duplicate image ids in the mapping.")
}

console.log(`Checking ${ids.length} unique images...`)
const broken = []
for (const photoId of ids) {
  const url = imageUrl(photoId)
  const ok = await isWorking(url)
  console.log(`${ok ? "OK  " : "FAIL"} ${photoId}`)
  if (!ok) broken.push(photoId)
}
if (broken.length > 0) {
  throw new Error(`Broken image ids: ${broken.join(", ")}`)
}

const env = fs.readFileSync(new URL("../.env", import.meta.url), "utf8")
const line = env
  .split(/\r?\n/)
  .find((entry) => entry.startsWith("BETTER_AUTH_DB_URL="))
const url = line.replace(/^BETTER_AUTH_DB_URL=/, "").replace(/^MONGODB_URI=/, "")

const client = new MongoClient(url)
await client.connect()
const services = client.db("wedplandb").collection("services")

let updated = 0
for (const [title, photoId] of Object.entries(IMAGE_BY_TITLE)) {
  const imageUrlValue = imageUrl(photoId)
  const result = await services.updateMany(
    { title },
    { $set: { images: [imageUrlValue], coverImage: imageUrlValue } },
  )

  console.log(
    `${result.modifiedCount > 0 ? "updated" : "skipped"} ${result.matchedCount} | ${title}`,
  )
  updated += result.modifiedCount
}

console.log(`\nDone. Documents updated: ${updated}`)
await client.close()
