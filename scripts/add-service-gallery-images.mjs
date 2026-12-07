import { MongoClient } from "mongodb"
import fs from "node:fs"

/**
 * Appends a second, unique, verified image to each demo service so the detail
 * gallery can show multiple photos. `coverImage` (used by cards) stays as is.
 */

const IMAGE_PARAMS = "auto=format&fit=crop&w=1200&q=80"

const SECOND_IMAGE_BY_TITLE = {
  "Wedding Stage Florals": "photo-1490750967868-88aa4486c946",
  "Bridal Dress and Styling": "photo-1594552072238-b8a33785b261",
  "Bridal Henna and Makeup": "photo-1522335789203-aabd1fc54bc9",
  "Bridal Makeup and Hair": "photo-1560066984-138dadb4c035",
  "Wedding Transportation and Luxury Van": "photo-1503376780353-7e6692767b70",
  "Islamic Wedding Catering": "photo-1467003909585-2f8a72700288",
  "Royal Wedding Dinner Service": "photo-1517248135467-4c7edcad34c4",
  "Wedding Bengali Cuisine Buffet": "photo-1555939594-58d7cb561ad1",
  "Wedding Music and DJ Setup": "photo-1516873240891-4bf014598ab4",
  "Wedding Photography with Backup Coverage": "photo-1522673607200-164d1b6ce486",
  "Wedding Videography Highlights": "photo-1516035069371-29a1b244cc32",
  "Floral Wall and Mandap Decor": "photo-1508610048659-a06b669e3321",
  "Bridal Flower Aisle": "photo-1502977249166-824b3a8a4d6d",
  "Wedding Cake and Desserts": "photo-1535141192574-5d4897c12636",
  "Wedding Day Coordination": "photo-1543269865-cbf427effbad",
  "Riverside Wedding Venue": "photo-1510076857177-7470076d4098",
  "Wedding Invitations & Stationery": "photo-1606216794074-735e91aa2c92",
  "Royal Wedding Decoration": "photo-1509927083803-4bd519298ac4",
  "Cinematic Wedding Films": "photo-1516450360452-9312f5e86fc7",
  "Wedding Event Planning": "photo-1465495976277-4387d4b0b4c6",
  "Wedding Photography Drone Coverage": "photo-1583939003579-730e3918a45a",
  "Intimate Wedding Videography": "photo-1507504031003-b417219a0fde",
  "Full Day Wedding Photography": "photo-1532712938310-34cb3982ef74",
}

function imageUrl(photoId) {
  return `https://images.unsplash.com/${photoId}?${IMAGE_PARAMS}`
}

const ids = Object.values(SECOND_IMAGE_BY_TITLE)
if (new Set(ids).size !== ids.length) {
  throw new Error("Duplicate image ids in the mapping.")
}

console.log(`Checking ${ids.length} unique images...`)
for (const photoId of ids) {
  const response = await fetch(imageUrl(photoId), {
    headers: { "User-Agent": "Mozilla/5.0" },
  })
  const contentType = response.headers.get("content-type") ?? ""
  const ok = response.ok && contentType.startsWith("image/")
  console.log(`${ok ? "OK  " : "FAIL"} ${photoId}`)
  if (!ok) {
    throw new Error(`Broken image id: ${photoId}`)
  }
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
for (const [title, photoId] of Object.entries(SECOND_IMAGE_BY_TITLE)) {
  const secondImage = imageUrl(photoId)
  const result = await services.updateMany(
    { title },
    { $set: { "images.1": secondImage } },
  )
  updated += result.modifiedCount
}

console.log(`\nDone. Documents updated: ${updated}`)
await client.close()
