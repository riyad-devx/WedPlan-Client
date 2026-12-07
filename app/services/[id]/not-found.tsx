import Link from "next/link"
import { SearchX } from "lucide-react"

export default function ServiceNotFound() {
  return (
    <main className="bg-background">
      <div className="mx-auto w-full max-w-[720px] px-5 py-24 text-center sm:px-8">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-[#722F37]/25 bg-[#722F37]/8 text-[#722F37]">
          <SearchX className="size-6" />
        </span>
        <h1 className="mt-6 font-display text-[2.1rem] leading-tight font-semibold tracking-tight text-foreground">
          Service not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          The service you are looking for does not exist or may have been
          removed. Check the link or browse our approved wedding services.
        </p>
        <Link
          href="/services"
          className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Browse services
        </Link>
      </div>
    </main>
  )
}
