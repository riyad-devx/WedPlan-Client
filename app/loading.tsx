
export default function Loading() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-5 bg-background px-4 text-foreground">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#b08d57]/20 border-t-[#b08d57]" />

        <span className="font-serif text-2xl font-semibold text-[#b08d57]">
          W
        </span>
      </div>

      <div className="space-y-2 text-center">
        <h2 className="font-serif text-2xl font-semibold tracking-wide">
          WedPlan
        </h2>

        <p className="text-sm text-muted-foreground">
          Preparing something beautiful...
        </p>
      </div>

      <div className="h-1 w-32 overflow-hidden rounded-full bg-[#b08d57]/15">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#b08d57]" />
      </div>
    </main>
  );
}
