import type { VendorPlan } from "./plans"

export const SERVICE_CATEGORIES = [
  "Photography",
  "Videography",
  "Venues",
  "Catering",
  "Decoration & Florals",
  "Makeup & Hair",
  "Music & DJ",
  "Wedding Planning",
  "Attire & Styling",
  "Invitations & Stationery",
  "Transportation",
  "Other",
] as const

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]

export const SERVICE_STATUSES = ["pending", "approved", "rejected"] as const

export type ServiceStatus = (typeof SERVICE_STATUSES)[number]

/** Services that count against the free-plan limit. */
export const ACTIVE_SERVICE_STATUSES: ServiceStatus[] = ["pending", "approved"]

export const MAX_SERVICE_IMAGES = 6

export type ServiceInput = {
  name: string
  category: ServiceCategory
  description: string
  price: number
  location: string
  images: string[]
}

export type ServiceFieldErrors = Partial<Record<keyof ServiceInput, string>>

/**
 * Shape stored in the `services` MongoDB collection.
 * The form field is `name`; the database field is `title`.
 */
export type ServiceDocument = {
  title: string
  category: ServiceCategory
  description: string
  price: number
  location: string
  images: string[]
  vendorId: string
  vendorName: string
  vendorEmail: string
  coverImage: string
  status: ServiceStatus
  plan: VendorPlan
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function validateServiceInput(raw: unknown): {
  errors: ServiceFieldErrors
  value: ServiceInput | null
} {
  const body =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {}
  const errors: ServiceFieldErrors = {}

  const name = typeof body.name === "string" ? body.name.trim() : ""
  if (!name) {
    errors.name = "Please enter a service name."
  } else if (name.length < 3) {
    errors.name = "Use at least 3 characters."
  } else if (name.length > 100) {
    errors.name = "Keep the name under 100 characters."
  }

  const category = typeof body.category === "string" ? body.category.trim() : ""
  if (!SERVICE_CATEGORIES.includes(category as ServiceCategory)) {
    errors.category = "Choose a service category."
  }

  const description =
    typeof body.description === "string" ? body.description.trim() : ""
  if (!description) {
    errors.description = "Please describe your service."
  } else if (description.length < 20) {
    errors.description = "Describe your service in at least 20 characters."
  } else if (description.length > 2000) {
    errors.description = "Keep the description under 2000 characters."
  }

  const rawPrice = body.price
  const price =
    typeof rawPrice === "number"
      ? rawPrice
      : typeof rawPrice === "string" && rawPrice.trim() !== ""
        ? Number(rawPrice)
        : Number.NaN
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a valid price greater than 0."
  } else if (price > 1_000_000) {
    errors.price = "Price must be $1,000,000 or less."
  }

  const location = typeof body.location === "string" ? body.location.trim() : ""
  if (!location) {
    errors.location = "Enter a location or coverage area."
  } else if (location.length < 2) {
    errors.location = "Use at least 2 characters."
  } else if (location.length > 120) {
    errors.location = "Keep the location under 120 characters."
  }

  const images = Array.isArray(body.images)
    ? body.images
        .filter((image): image is string => typeof image === "string")
        .map((image) => image.trim())
        .filter(Boolean)
    : []

  if (images.length === 0) {
    errors.images = "Upload at least one service image."
  } else if (images.length > MAX_SERVICE_IMAGES) {
    errors.images = `Upload no more than ${MAX_SERVICE_IMAGES} images.`
  } else if (images.some((image) => !isHttpUrl(image))) {
    errors.images = "One or more image links are invalid. Please upload again."
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null }
  }

  return {
    errors,
    value: {
      name,
      category: category as ServiceCategory,
      description,
      price,
      location,
      images,
    },
  }
}
