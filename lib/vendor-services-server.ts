import { ObjectId } from "mongodb"

import { db } from "./db"
import { mapServiceDocument } from "./services-server"
import type { ServiceDocument, ServiceInput } from "./services"
import type { Service } from "./types/service"

function servicesCollection() {
  return db.collection<ServiceDocument>("services")
}

/**
 * Services owned by one vendor, newest first. An optional limit keeps dashboard
 * previews cheap without changing the full list.
 */
export async function listVendorServices(
  vendorId: string,
  limit?: number
): Promise<Service[]> {
  if (!ObjectId.isValid(vendorId)) {
    return []
  }

  const cursor = servicesCollection().find({ vendorId }).sort({ createdAt: -1 })

  const documents = await (
    limit && limit > 0 ? cursor.limit(limit) : cursor
  ).toArray()

  return documents.map((document) => mapServiceDocument(document, null))
}

/** A single service, scoped to its owner. */
export async function getVendorService(
  id: string,
  vendorId: string
): Promise<Service | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const document = await servicesCollection().findOne({
    _id: new ObjectId(id),
    vendorId,
  })

  return document ? mapServiceDocument(document, null) : null
}

export type VendorServiceUpdate =
  | { kind: "availability"; isActive: boolean }
  | { kind: "details"; input: ServiceInput }

/**
 * Updates an owned service. Only the fields the vendor controls are written:
 * `status`, `plan` and `vendorId` are never touched here, so approval always
 * stays with the admin (editing a rejected service keeps it rejected).
 */
export async function updateVendorService(
  id: string,
  vendorId: string,
  update: VendorServiceUpdate
): Promise<Service | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const now = new Date()
  const set =
    update.kind === "availability"
      ? { isActive: update.isActive, updatedAt: now }
      : {
          title: update.input.name,
          category: update.input.category,
          description: update.input.description,
          price: update.input.price,
          location: update.input.location,
          images: update.input.images,
          coverImage: update.input.images[0],
          updatedAt: now,
        }

  const updated = await servicesCollection().findOneAndUpdate(
    { _id: new ObjectId(id), vendorId },
    { $set: set },
    { returnDocument: "after" }
  )

  return updated ? mapServiceDocument(updated, null) : null
}

/** Deletes an owned service. Returns false when nothing matched the owner. */
export async function deleteVendorService(
  id: string,
  vendorId: string
): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false
  }

  const result = await servicesCollection().deleteOne({
    _id: new ObjectId(id),
    vendorId,
  })

  return result.deletedCount === 1
}
