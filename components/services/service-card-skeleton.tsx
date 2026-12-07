export function ServiceCardSkeleton() {
  return (
    <div
      aria-hidden
      className="overflow-hidden rounded-3xl border border-border/70 bg-card"
    >
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <div className="space-y-4 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
        <div className="h-3 w-1/3 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-full animate-pulse rounded-md bg-muted" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  )
}
