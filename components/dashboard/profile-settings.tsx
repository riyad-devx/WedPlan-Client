"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  AtSign,
  CheckCircle2,
  ImageIcon,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react"

import { getInitials } from "@/components/navbar/initials"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export type ProfileSettingsUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
  businessName?: string | null
}

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-background/70 px-3.5 text-sm text-foreground shadow-sm transition-colors duration-200 outline-none placeholder:text-muted-foreground/70 hover:border-border focus:border-gold/60 focus:ring-2 focus:ring-gold/30 disabled:cursor-not-allowed disabled:bg-muted/40 disabled:text-muted-foreground"

const labelClass =
  "text-[0.6rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase"

const errorClass = "mt-1.5 text-xs font-medium text-destructive"

const roleLabels: Record<string, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function ProfileSettings({ user }: { user: ProfileSettingsUser }) {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = React.useState(user.name ?? "")
  const [image, setImage] = React.useState(user.image ?? "")
  const [isSavingProfile, setIsSavingProfile] = React.useState(false)
  const [profileError, setProfileError] = React.useState("")

  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [isSavingPassword, setIsSavingPassword] = React.useState(false)
  const [passwordError, setPasswordError] = React.useState("")

  const email = user.email ?? ""
  const roleLabel = user.role ? (roleLabels[user.role] ?? user.role) : "Member"
  const previewImage = image.trim()
  const hasImagePreview = isHttpUrl(previewImage)

  async function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSavingProfile) {
      return
    }

    const trimmedName = name.trim()
    const trimmedImage = image.trim()

    if (trimmedName.length < 2) {
      setProfileError("Please enter your full name (at least 2 characters).")
      return
    }

    if (trimmedImage && !isHttpUrl(trimmedImage)) {
      setProfileError("The photo link must start with http:// or https://.")
      return
    }

    setProfileError("")
    setIsSavingProfile(true)

    try {
      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      })

      if (error) {
        setProfileError(error.message ?? "We could not save your profile.")
        toast({
          title: "Profile not saved",
          description: error.message ?? "Please try again in a moment.",
          variant: "error",
        })
        return
      }

      toast({
        title: "Profile updated",
        description: "Your profile information has been saved.",
        variant: "success",
      })
      router.refresh()
    } catch {
      toast({
        title: "Profile not saved",
        description: "Something went wrong. Please try again.",
        variant: "error",
      })
    } finally {
      setIsSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (isSavingPassword) {
      return
    }

    if (!currentPassword) {
      setPasswordError("Enter your current password.")
      return
    }

    if (
      newPassword.length < 6 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword)
    ) {
      setPasswordError(
        "The new password needs at least 6 characters, with uppercase and lowercase letters."
      )
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.")
      return
    }

    if (newPassword === currentPassword) {
      setPasswordError("Choose a password that is different from the current one.")
      return
    }

    setPasswordError("")
    setIsSavingPassword(true)

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      })

      if (error) {
        setPasswordError(error.message ?? "We could not update your password.")
        toast({
          title: "Password not updated",
          description: error.message ?? "Please try again in a moment.",
          variant: "error",
        })
        return
      }

      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      toast({
        title: "Password updated",
        description: "Use your new password the next time you sign in.",
        variant: "success",
      })
    } catch {
      toast({
        title: "Password not updated",
        description: "Something went wrong. Please try again.",
        variant: "error",
      })
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <section>
      <header>
        <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
          Account
        </p>
        <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
          Profile Settings
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Update the profile information shown across WedPlan.
        </p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-3xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-40px_rgba(42,38,34,0.45)] sm:p-6 dark:shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center gap-2.5 border-b border-border/70 pb-4">
            <span className="grid size-9 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
              <UserRound className="size-4" />
            </span>
            <div>
              <h2 className="font-heading text-lg leading-tight font-semibold text-foreground">
                Profile information
              </h2>
              <p className="text-xs text-muted-foreground">
                This is how vendors and couples will see you.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <Avatar className="size-16 ring-1 ring-gold/30">
                {hasImagePreview ? (
                  <AvatarImage src={previewImage} alt="" />
                ) : null}
                <AvatarFallback className="text-base">
                  {getInitials(name, email)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Profile photo
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Paste an image link, or leave it empty for your initials.
                </p>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="profile-name">
                Full name
              </label>
              <div className="relative mt-2">
                <UserRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setProfileError("")
                  }}
                  placeholder="Your full name"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="profile-image">
                Photo link
              </label>
              <div className="relative mt-2">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="profile-image"
                  name="image"
                  type="url"
                  autoComplete="url"
                  value={image}
                  onChange={(event) => {
                    setImage(event.target.value)
                    setProfileError("")
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="profile-email">
                Email address
              </label>
              <div className="relative mt-2">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                  className={cn(inputClass, "pl-10")}
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Your email is used for signing in and cannot be changed here.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-border/70 bg-background/60 px-3.5 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <ShieldCheck className="size-4 text-gold-strong" />
                Account type
              </span>
              <span className="inline-flex items-center rounded-full border border-gold/45 bg-gold/10 px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] text-gold-strong uppercase">
                {roleLabel}
              </span>
            </div>

            {user.businessName ? (
              <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-border/70 bg-background/60 px-3.5 py-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Store className="size-4 text-gold-strong" />
                  Business name
                </span>
                <span className="text-sm text-muted-foreground">
                  {user.businessName}
                </span>
              </div>
            ) : null}

            {profileError ? (
              <p role="alert" className={errorClass}>
                {profileError}
              </p>
            ) : null}

            <div className="flex justify-end border-t border-border/70 pt-4">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#722F37] px-6 text-[0.64rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSavingProfile ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {isSavingProfile ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </form>

        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-3xl border border-border/70 bg-card p-5 shadow-[0_18px_50px_-40px_rgba(42,38,34,0.45)] sm:p-6 dark:shadow-[0_20px_60px_-40px_rgba(0,0,0,0.9)]"
        >
          <div className="flex items-center gap-2.5 border-b border-border/70 pb-4">
            <span className="grid size-9 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
              <KeyRound className="size-4" />
            </span>
            <div>
              <h2 className="font-heading text-lg leading-tight font-semibold text-foreground">
                Password
              </h2>
              <p className="text-xs text-muted-foreground">
                Keep your account secure.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-4">
            <div>
              <label className={labelClass} htmlFor="current-password">
                Current password
              </label>
              <div className="relative mt-2">
                <LockKeyhole className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => {
                    setCurrentPassword(event.target.value)
                    setPasswordError("")
                  }}
                  placeholder="Enter current password"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="new-password">
                New password
              </label>
              <div className="relative mt-2">
                <AtSign className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value)
                    setPasswordError("")
                  }}
                  placeholder="At least 6 characters"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="confirm-password">
                Confirm new password
              </label>
              <div className="relative mt-2">
                <CheckCircle2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    setPasswordError("")
                  }}
                  placeholder="Repeat new password"
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>

            {passwordError ? (
              <p role="alert" className={errorClass}>
                {passwordError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSavingPassword}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-5 text-[0.64rem] font-semibold tracking-[0.16em] text-gold-strong uppercase transition-colors duration-200 outline-none hover:bg-gold/20 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSavingPassword ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <KeyRound className="size-4" />
              )}
              {isSavingPassword ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
