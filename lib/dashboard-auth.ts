import "server-only"

import { getSession } from "./core/server"
import { isAppRole, type AppRole } from "./roles"
import { getUserById } from "./users-server"

type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>

export type DashboardAuth =
  | { status: "unauthenticated" }
  | { status: "blocked" }
  | { status: "invalid-role" }
  | { status: "ok"; session: Session; role: AppRole }

/**
 * Shared gate for every dashboard layout.
 *
 * It always re-reads `isBlocked` from MongoDB because the session cookie keeps
 * working after an admin blocks an account (Better Auth sessions are opaque
 * tokens and are only revoked explicitly). Missing users are treated as
 * signed-out so a deleted account cannot keep browsing.
 */
export async function getDashboardAuth(): Promise<DashboardAuth> {
  const session = await getSession()

  if (!session) {
    return { status: "unauthenticated" }
  }

  const user = await getUserById(session.user.id)

  if (!user) {
    return { status: "unauthenticated" }
  }

  if (user.isBlocked) {
    return { status: "blocked" }
  }

  const role = session.user.role

  if (!isAppRole(role)) {
    return { status: "invalid-role" }
  }

  return { status: "ok", session, role }
}
