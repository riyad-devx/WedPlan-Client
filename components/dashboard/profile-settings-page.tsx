import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { APP_HOME, isAppRole } from "@/lib/roles"

import { ProfileSettings } from "./profile-settings"

/** Server wrapper that reads the signed-in user and renders the profile form. */
export async function ProfileSettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  if (!isAppRole(session.user.role)) {
    redirect(APP_HOME.customer)
  }

  return (
    <ProfileSettings
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
        role: session.user.role,
        businessName: session.user.businessName ?? null,
      }}
    />
  )
}
