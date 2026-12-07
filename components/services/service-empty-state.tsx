import { SearchX } from "lucide-react"

export function ServiceEmptyState({
  title,
  description,
  onClear,
}: {
  title: string
  description: string
  onClear?: () => void
}) {
  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/25 bg-gold/[0.07] text-gold-strong">
        <SearchX className="size-6" />
      </span>
      <h3 className="mt-5 font-heading text-2xl font-semibold text-foreground">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {description}
      </p>
      {onClear ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-gold/50 bg-gold/10 px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-gold-strong uppercase transition-all duration-200 outline-none hover:bg-gold/20 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Clear all filters
        </button>
      ) : null}
    </div>
  )
}
