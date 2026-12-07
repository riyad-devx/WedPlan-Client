"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Menu, X } from "lucide-react"

export function DashboardShell({
  sidebar,
  children,
}: {
  sidebar: React.ReactNode
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <Dialog.Trigger className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card/80 px-4 text-sm font-medium text-foreground shadow-sm transition-colors duration-200 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-gold/50">
            <Menu className="size-4" />
            Dashboard menu
          </Dialog.Trigger>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <aside className="hidden w-[280px] shrink-0 lg:sticky lg:top-24 lg:block">
            {sidebar}
          </aside>

          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 dark:bg-black/60" />
        <Dialog.Popup
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) {
              setOpen(false)
            }
          }}
          className="fixed inset-y-0 left-0 z-50 w-[min(88vw,20rem)] overflow-y-auto bg-background p-3 shadow-2xl transition-transform duration-300 ease-out outline-none data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full"
        >
          <Dialog.Title className="sr-only">Dashboard navigation</Dialog.Title>
          <Dialog.Description className="sr-only">
            Navigate your WedPlan dashboard.
          </Dialog.Description>

          <Dialog.Close
            aria-label="Close menu"
            className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-full border border-border/70 bg-background/90 text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
          >
            <X className="size-4" />
          </Dialog.Close>

          {sidebar}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
