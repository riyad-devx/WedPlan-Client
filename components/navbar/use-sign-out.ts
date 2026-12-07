"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { signOut } from "@/lib/auth-client"

export function useSignOut() {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = React.useState(false)

  async function handleSignOut() {
    if (isSigningOut) {
      return
    }

    setIsSigningOut(true)

    try {
      await signOut()
    } catch (error) {
      console.error("Unable to sign out", error)
    } finally {
      router.push("/")
      router.refresh()
      setIsSigningOut(false)
    }
  }

  return { isSigningOut, handleSignOut }
}
