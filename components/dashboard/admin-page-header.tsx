import type * as React from "react"

/**
 * Shared heading block for every Admin Console screen. Keeping the eyebrow,
 * display title, description, and count line in one place is what makes the
 * Overview, Users, Services, and Transactions pages read as one product.
 */
export function AdminPageHeader({
  title,
  description,
  meta,
  actions,
}: {
  title: string
  description: React.ReactNode
  meta?: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
          Admin Console
        </p>
        <h1 className="mt-3 font-display text-[2.2rem] leading-tight font-semibold tracking-tight text-foreground sm:text-[2.6rem]">
          {title}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {meta ? (
          <p className="mt-3 text-[0.66rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            {meta}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      ) : null}
    </header>
  )
}
