import { normalizeVendorPlan } from "./plans"
import type { ServiceCategory, ServiceStatus } from "./services"
import type { Service } from "./types/service"

/** Raw shape returned by the Express `/admin/services` endpoints. */
export type AdminServiceDocument = {
  _id?: unknown
  id?: unknown
  name?: unknown
  title?: unknown
  category?: unknown
  description?: unknown
  price?: unknown
  location?: unknown
  images?: unknown
  coverImage?: unknown
  vendorId?: unknown
  vendorName?: unknown
  vendorEmail?: unknown
  vendorImage?: unknown
  status?: unknown
  plan?: unknown
  isActive?: unknown
  createdAt?: unknown
  updatedAt?: unknown
}

function toIsoString(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString()
  }

  if (typeof value === "string") {
    return value
  }

  return new Date(0).toISOString()
}

/**
 * Normalizes a raw admin service document into the `Service` shape the admin
 * console consumes. The API server returns Mongo documents (`_id`, legacy
 * `name`), while the client relies on `id`, `title`, `coverImage`, `plan`, and
 * `isActive`. Doing the mapping here keeps every admin action pointed at a
 * real service id.
 */
export function mapAdminServiceDocument(
  document: AdminServiceDocument
): Service {
  const images = Array.isArray(document.images)
    ? document.images.filter(
        (image): image is string => typeof image === "string"
      )
    : []

  const id = document._id ?? document.id
  const title =
    typeof document.title === "string"
      ? document.title
      : typeof document.name === "string"
        ? document.name
        : ""

  const status: ServiceStatus =
    document.status === "approved" ||
    document.status === "rejected" ||
    document.status === "pending"
      ? document.status
      : "pending"

  return {
    id: id ? String(id) : "",
    title,
    category:
      typeof document.category === "string"
        ? (document.category as ServiceCategory)
        : "Other",
    description:
      typeof document.description === "string" ? document.description : "",
    price:
      typeof document.price === "number"
        ? document.price
        : Number(document.price) || 0,
    location: typeof document.location === "string" ? document.location : "",
    images,
    coverImage:
      typeof document.coverImage === "string"
        ? document.coverImage
        : (images[0] ?? null),
    vendorId: typeof document.vendorId === "string" ? document.vendorId : "",
    vendorName:
      typeof document.vendorName === "string" ? document.vendorName : "",
    vendorEmail:
      typeof document.vendorEmail === "string" ? document.vendorEmail : "",
    vendorImage:
      typeof document.vendorImage === "string" ? document.vendorImage : null,
    status,
    plan: normalizeVendorPlan(document.plan),
    isActive: document.isActive === true,
    createdAt: toIsoString(document.createdAt),
    updatedAt: toIsoString(document.updatedAt),
  }
}
