export function PagePlaceholder({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <section className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-[0_18px_50px_-36px_rgba(42,38,34,0.4)] sm:p-8 dark:shadow-[0_22px_60px_-36px_rgba(0,0,0,0.8)]">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {description}
      </p>

      <div className="mt-6 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-6 py-12 text-center">
        <p className="text-sm font-medium text-foreground">Coming soon</p>
        <p className="mt-1 text-sm text-muted-foreground">
          This section is ready for your data.
        </p>
      </div>
    </section>
  )
}
