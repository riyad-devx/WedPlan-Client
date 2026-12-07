import fs from "node:fs"
import { MongoClient } from "mongodb"

const BASE = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
const PASSWORD = "WedPlan@123"
const DB_NAME = "wedplandb"

const IMG = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`

const vendors = [
  {
    fullName: "Ayesha Rahman",
    businessName: "Ayesha Wedding Studio",
    email: "ayesha.wedding.bd@gmail.com",
    image: IMG("photo-1529626455594-4ff0802cfb7e"),
  },
  {
    fullName: "Rafiq Ahmed",
    businessName: "Rafiq Events",
    email: "rafiq.events.bd@gmail.com",
    image: IMG("photo-1508214751196-bcfd4ca60f91"),
  },
  {
    fullName: "Nusrat Jahan",
    businessName: "Nusrat Florals",
    email: "nusrat.florals.bd@gmail.com",
    image: IMG("photo-1466692476868-aef1dfb1e735"),
  },
  {
    fullName: "Tanvir Islam",
    businessName: "Tanvir Photography",
    email: "tanvir.photo.bd@gmail.com",
    image: IMG("photo-1510812431401-41d2bd2722f3"),
  },
  {
    fullName: "Mithila Sen",
    businessName: "Mithila Catering",
    email: "mithila.catering.bd@gmail.com",
    image: IMG("photo-1502082553048-f009c37129b9"),
  },
  {
    fullName: "Rakib Chowdhury",
    businessName: "Rakib Beauty Studio",
    email: "rakib.makeup.bd@gmail.com",
    image: IMG("photo-1473093295043-cdd812d0e601"),
  },
]

function makeService({ title, category, description, price, location, image, ownerEmail }) {
  const now = new Date()
  const owner = vendors.find((vendor) => vendor.email === ownerEmail)
  return {
    title,
    category,
    description,
    price,
    location,
    images: [image],
    coverImage: image,
    vendorId: "",
    vendorName: owner?.businessName ?? "",
    vendorEmail: owner?.email ?? "",
    ownerEmail,
    status: "approved",
    plan: "free",
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }
}

const services = [
  // Ayesha Rahman — Ayesha Wedding Studio
  makeService({ title: "Golden Hour Wedding Photography", category: "Photography", description: "Cinematic wedding photography capturing the golden hour glow between the couple and their closest family members.", price: 85000, location: "Dhaka & Narayanganj", image: IMG("photo-1473093295043-cdd812d0e601"), ownerEmail: "ayesha.wedding.bd@gmail.com" }),
  makeService({ title: "Full Day Wedding Photography", category: "Photography", description: "Complete wedding day coverage from the first look to the final toast and dance floor moments.", price: 125000, location: "Chattogram", image: IMG("photo-1508214751196-bcfd4ca60f91"), ownerEmail: "ayesha.wedding.bd@gmail.com" }),
  makeService({ title: "Intimate Wedding Videography", category: "Videography", description: "Documentary wedding films with candid moments, heartfelt vows and the last dance.", price: 150000, location: "Dhaka", image: IMG("photo-1529626455594-4ff0802cfb7e"), ownerEmail: "ayesha.wedding.bd@gmail.com" }),
  makeService({ title: "Wedding Engagement Photography", category: "Photography", description: "Soft, romantic engagement session to remember the beginning of the story.", price: 45000, location: "Dhaka", image: IMG("photo-1502082553048-f009c37129b9"), ownerEmail: "ayesha.wedding.bd@gmail.com" }),
  makeService({ title: "Wedding Photography Drone Coverage", category: "Videography", description: "Drone aerial wedding photography and cinematic aerial shots.", price: 180000, location: "Dhaka", image: IMG("photo-1512568400610-62da28bc8a13"), ownerEmail: "ayesha.wedding.bd@gmail.com" }),

  // Rafiq Ahmed — Rafiq Events
  makeService({ title: "Wedding Event Planning", category: "Wedding Planning", description: "Full planning support from venue scouting to day-of coordination and vendor management.", price: 60000, location: "Dhaka", image: IMG("photo-1441974231531-c6227db76b6e"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Cinematic Wedding Films", category: "Videography", description: "Premium wedding film production with cinematic shots and edited highlight film.", price: 160000, location: "Dhaka", image: IMG("photo-1416879595882-3373a0480b5b"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Royal Wedding Decoration", category: "Decoration & Florals", description: "Luxury wedding stage, arch and floral decoration for large celebration halls.", price: 95000, location: "Gazipur", image: IMG("photo-1508214751196-bcfd4ca60f91"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Wedding Invitations & Stationery", category: "Invitations & Stationery", description: "Custom wedding invitations, RSVP cards and printed stationery suite.", price: 15000, location: "Dhaka", image: IMG("photo-1466692476868-aef1dfb1e735"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Riverside Wedding Venue", category: "Venues", description: "Riverside banquet hall with garden space for intimate and grand weddings.", price: 70000, location: "Dhaka", image: IMG("photo-1508214751196-bcfd4ca60f91"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Wedding Day Coordination", category: "Wedding Planning", description: "Day-of coordination with timeline management and vendor supervision.", price: 55000, location: "Dhaka", image: IMG("photo-1529626455594-4ff0802cfb7e"), ownerEmail: "rafiq.events.bd@gmail.com" }),
  makeService({ title: "Wedding Cake and Desserts", category: "Other", description: "Custom wedding cake and dessert table with catering coordination.", price: 22000, location: "Dhaka", image: IMG("photo-1502082553048-f009c37129b9"), ownerEmail: "rafiq.events.bd@gmail.com" }),

  // Nusrat Jahan — Nusrat Florals
  makeService({ title: "Bridal Flower Aisle", category: "Decoration & Florals", description: "Handmade bridal aisle and pew-side floral arrangements for the grand entrance.", price: 35000, location: "Dhaka", image: IMG("photo-1466692476868-aef1dfb1e735"), ownerEmail: "nusrat.florals.bd@gmail.com" }),
  makeService({ title: "Wedding Stage Florals", category: "Decoration & Florals", description: "Large wedding stage florals, hanging installations and aisle decor.", price: 75000, location: "Gazipur", image: IMG("photo-1416879595882-3373a0480b5b"), ownerEmail: "nusrat.florals.bd@gmail.com" }),
  makeService({ title: "Floral Wall and Mandap Decor", category: "Decoration & Florals", description: "Ceremony mandap, floral wall backdrop and reception table florals.", price: 55000, location: "Dhaka", image: IMG("photo-1529626455594-4ff0802cfb7e"), ownerEmail: "nusrat.florals.bd@gmail.com" }),
  makeService({ title: "Wedding Videography Highlights", category: "Videography", description: "Edited 3-minute highlight film from the wedding day.", price: 95000, location: "Dhaka", image: IMG("photo-1473093295043-cdd812d0e601"), ownerEmail: "nusrat.florals.bd@gmail.com" }),

  // Tanvir Islam — Tanvir Photography
  makeService({ title: "Traditional Bengali Wedding Photography", category: "Photography", description: "Authentic photography of Bengali wedding rituals from shorgobi to bhog sansar.", price: 95000, location: "Dhaka", image: IMG("photo-1473093295043-cdd812d0e601"), ownerEmail: "tanvir.photo.bd@gmail.com" }),
  makeService({ title: "Wedding Photography with Backup Coverage", category: "Photography", description: "Secondary photographer and assistant coverage during key ceremony moments.", price: 60000, location: "Dhaka & Bogra", image: IMG("photo-1512568400610-62da28bc8a13"), ownerEmail: "tanvir.photo.bd@gmail.com" }),
  makeService({ title: "Wedding Music and DJ Setup", category: "Music & DJ", description: "Professional DJ setup, sound and lighting for the wedding night.", price: 45000, location: "Dhaka", image: IMG("photo-1441974231531-c6227db76b6e"), ownerEmail: "tanvir.photo.bd@gmail.com" }),
  makeService({ title: "Wedding Photography Luxe Coverage", category: "Photography", description: "Premium multi-camera wedding photography package.", price: 175000, location: "Dhaka", image: IMG("photo-1508214751196-bcfd4ca60f91"), ownerEmail: "tanvir.photo.bd@gmail.com" }),

  // Mithila Sen — Mithila Catering
  makeService({ title: "Wedding Bengali Cuisine Buffet", category: "Catering", description: "Multi-cuisine Bengali wedding buffet with traditional dishes and dietary options.", price: 55000, location: "Dhaka", image: IMG("photo-1508214751196-bcfd4ca60f91"), ownerEmail: "mithila.catering.bd@gmail.com" }),
  makeService({ title: "Royal Wedding Dinner Service", category: "Catering", description: "Full-service wedding dinner with plated courses and service staff.", price: 42000, location: "Dhaka", image: IMG("photo-1529626455594-4ff0802cfb7e"), ownerEmail: "mithila.catering.bd@gmail.com" }),
  makeService({ title: "Islamic Wedding Catering", category: "Catering", description: "Halal wedding catering for Muslim couples with traditional Islamic dishes.", price: 38000, location: "Dhaka", image: IMG("photo-1466692476868-aef1dfb1e735"), ownerEmail: "mithila.catering.bd@gmail.com" }),
  makeService({ title: "Wedding Transportation and Luxury Van", category: "Transportation", description: "Luxury wedding transportation and guest shuttle service.", price: 12000, location: "Dhaka & Nageswari", image: IMG("photo-1502082553048-f009c37129b9"), ownerEmail: "mithila.catering.bd@gmail.com" }),

  // Rakib Chowdhury — Rakib Beauty Studio
  makeService({ title: "Bridal Makeup and Hair", category: "Makeup & Hair", description: "Bridal makeup, jewellery and wedding hairstyle for the big day.", price: 25000, location: "Dhaka", image: IMG("photo-1473093295043-cdd812d0e601"), ownerEmail: "rakib.makeup.bd@gmail.com" }),
  makeService({ title: "Bridal Henna and Makeup", category: "Makeup & Hair", description: "Bridal henna application and makeup sessions before the wedding.", price: 22000, location: "Dhaka", image: IMG("photo-1510812431401-41d2bd2722f3"), ownerEmail: "rakib.makeup.bd@gmail.com" }),
  makeService({ title: "Bridal Dress and Styling", category: "Attire & Styling", description: "Bridal dress consultation, fitting and styling support.", price: 30000, location: "Dhaka", image: IMG("photo-1512568400610-62da28bc8a13"), ownerEmail: "rakib.makeup.bd@gmail.com" }),
]

async function main() {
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
  const uri = (env.BETTER_AUTH_DB_URL || "").replace(/^MONGODB_URI=/, "")
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(DB_NAME)

  const createdVendors = []

  for (const vendor of vendors) {
    const existingUser = await db.collection("user").findOne({ email: vendor.email })
    let userId = existingUser?._id?.toString() ?? null

    if (!userId) {
      const response = await fetch(`${BASE}/api/auth/sign-up/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: BASE,
          Cookie: "wedplan_signup_role=vendor; path=/; max-age=600; samesite=lax",
        },
        body: JSON.stringify({
          name: vendor.fullName,
          email: vendor.email,
          password: PASSWORD,
          image: vendor.image,
          callbackURL: "/dashboard/vendor",
        }),
      })
      const payload = await response.json().catch(() => null)
      const user = await db.collection("user").findOne({ email: vendor.email })
      userId = user?._id?.toString() ?? payload?.user?.id ?? null
    }

    createdVendors.push({ ...vendor, userId, existed: Boolean(existingUser) })
  }

  const finalServices = services.map((service) => {
    const ownerRecord = createdVendors.find(
      (vendor) => vendor.email === service.ownerEmail,
    )
    return {
      ...service,
      vendorId: ownerRecord?.userId ?? "",
      vendorName: ownerRecord?.businessName ?? "",
      vendorEmail: ownerRecord?.email ?? "",
    }
  })

  const servicesCollection = db.collection("services")
  const demoTitles = [...new Set(services.map((service) => service.title))]
  const deleteResult = await servicesCollection.deleteMany({
    title: { $in: demoTitles },
  })
  const insertResult = await servicesCollection.insertMany(finalServices)

  console.log("seed complete")
  console.log("vendors created:", createdVendors.length)
  for (const vendor of createdVendors) {
    console.log(
      JSON.stringify({
        email: vendor.email,
        businessName: vendor.businessName,
        userId: vendor.userId,
        existedBefore: vendor.existed,
      }),
    )
  }
  console.log("services deleted:", deleteResult.deletedCount)
  console.log("services inserted:", insertResult.insertedCount)

  await client.close()
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
