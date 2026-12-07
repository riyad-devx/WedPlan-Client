"use client"

import { Menu } from "@base-ui/react/menu"
import { ChevronDown, LayoutDashboard, LogOut, Settings } from "lucide-react"
import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import { getInitials } from "./initials"
import { dashboardRouteForRole, settingsRouteForRole } from "./nav-config"
import { useSignOut } from "./use-sign-out"

export type NavbarUser = {
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
}

const itemClass =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-popover-foreground outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"

export function UserMenu({ user }: { user: NavbarUser }) {
  const router = useRouter()
  const { handleSignOut, isSigningOut } = useSignOut()
  const name = user.name?.trim() || user.email?.split("@")[0] || "Your account"

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Open account menu"
        className="group flex items-center gap-2 rounded-full border border-transparent py-1 pr-2 pl-1 transition-colors duration-200 outline-none hover:border-border hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-gold/50 data-[pressed]:border-border data-[pressed]:bg-muted/60"
      >
        <Avatar className="size-8 ring-1 ring-gold/30">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback>{getInitials(user.name, user.email)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 truncate text-sm font-medium text-foreground xl:block">
          {name}
        </span>
        <ChevronDown className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[pressed]:rotate-180" />
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner
          className="z-50 outline-none"
          sideOffset={10}
          align="end"
        >
          <Menu.Popup className="w-72 origin-[var(--transform-origin)] rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl shadow-black/5 transition-[scale,opacity] duration-150 ease-out data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:transition-none dark:shadow-black/40">
            <div className="flex items-center gap-3 px-3 py-3">
              <Avatar className="size-10">
                {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                <AvatarFallback>
                  {getInitials(user.name, user.email)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                {user.email ? (
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                ) : null}
              </div>
            </div>

            <Menu.Separator className="mx-2 my-1 h-px bg-border" />

            <Menu.Item
              className={itemClass}
              onClick={() => router.push(dashboardRouteForRole(user.role))}
            >
              <LayoutDashboard className="size-4 text-muted-foreground" />
              Dashboard
            </Menu.Item>
            <Menu.Item
              className={itemClass}
              onClick={() => router.push(settingsRouteForRole(user.role))}
            >
              <Settings className="size-4 text-muted-foreground" />
              Profile Settings
            </Menu.Item>

            <Menu.Separator className="mx-2 my-1 h-px bg-border" />

            <Menu.Item
              className={cn(
                itemClass,
                "text-destructive data-[highlighted]:bg-destructive/10 data-[highlighted]:text-destructive"
              )}
              disabled={isSigningOut}
              onClick={handleSignOut}
            >
              <LogOut className="size-4" />
              {isSigningOut ? "Signing out…" : "Logout"}
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
