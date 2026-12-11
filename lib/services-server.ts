import { ObjectId } from "mongodb"
import type { WithId } from "mongodb"

import { db } from "./db"
import type { ServiceDocument } from "./services"
import type { PublicService, Service } from "./types/service"

type VendorDocument = {
  name?: string | null
  email?: string | null
  image?: string | null
}

/** Maps a `services` document (plus its vendor user) to the public `Service` shape. */
export function mapServiceDocument(
  service: WithId<ServiceDocument>,
  vendor: VendorDocument | null,
): Service {
  return {
    id: service._id.toString(),
    title: service.title,
    category: service.category,
    description: service.description,
    price: service.price,
    location: service.location,
    images: service.images,
    coverImage: service.coverImage ?? service.images[0] ?? null,
    vendorId: service.vendorId,
    vendorName: service.vendorName ?? vendor?.name ?? "",
    vendorEmail: service.vendorEmail ?? vendor?.email ?? "",
    vendorImage: vendor?.image ?? null,
    status: service.status,
    plan: service.plan,
    isActive: service.isActive,
    createdAt: service.createdAt.toISOString(),
    updatedAt: service.updatedAt.toISOString(),
  }
}

async function findVendors(vendorIds: string[]) {
  const validIds = vendorIds.filter((vendorId) => ObjectId.isValid(vendorId))

  const vendors = validIds.length
    ? await db
        .collection("user")
        .find({ _id: { $in: validIds.map((vendorId) => new ObjectId(vendorId)) } })
        .toArray()
    : []

  return new Map(
    vendors.map((vendor) => [
      vendor._id.toString(),
      vendor as unknown as VendorDocument,
    ]),
  )
}

/**
 * Strips internal fields (vendor email, status, plan, active flag) before a
 * service leaves the server through the public API.
 */
export function toPublicService(service: Service): PublicService {
  return {
    id: service.id,
    title: service.title,
    category: service.category,
    description: service.description,
    price: service.price,
    location: service.location,
    images: service.images,
    coverImage: service.coverImage,
    vendorId: service.vendorId,
    vendorName: service.vendorName,
    vendorImage: service.vendorImage,
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  }
}

/** Every approved, active service, newest first. */
export async function listApprovedServices(): Promise<PublicService[]> {
  const services = await db
    .collection<ServiceDocument>("services")
    .find({ status: "approved", isActive: true })
    .sort({ createdAt: -1 })
    .toArray()

  const vendorsById = await findVendors([
    ...new Set(
      services
        .map((service) => service.vendorId)
        .filter((vendorId): vendorId is string => Boolean(vendorId)),
    ),
  ])

  return services.map((service) =>
    toPublicService(
      mapServiceDocument(
        service,
        service.vendorId ? vendorsById.get(service.vendorId) ?? null : null,
      ),
    ),
  )
}

/**
 * Looks up a single service by its public id, regardless of status, so callers
 * can tell "does not exist" apart from "not available for booking".
 */
export async function getServiceById(id: string): Promise<Service | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const service = await db
    .collection<ServiceDocument>("services")
    .findOne({ _id: new ObjectId(id) })

  if (!service) {
    return null
  }

  const vendorsById = await findVendors(
    service.vendorId ? [service.vendorId] : [],
  )

  return mapServiceDocument(
    service,
    service.vendorId ? vendorsById.get(service.vendorId) ?? null : null,
  )
}
