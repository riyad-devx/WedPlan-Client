import { ObjectId } from "mongodb"

import { db } from "./db"

/**
 * Looks up a user account by its Better Auth id. Used by the server-side
 * authorization guards to resolve the caller's block status before any
 * protected action runs.
 */
export async function getUserById(id: string) {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const user = await db
    .collection("user")
    .findOne({ _id: new ObjectId(id) }, { projection: { isBlocked: 1 } })

  if (!user) {
    return null
  }

  return {
    isBlocked: user.isBlocked === true,
  }
}
