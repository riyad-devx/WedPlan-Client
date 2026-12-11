"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { AlertCircle, Search } from "lucide-react"

import { ServiceCardSkeleton } from "@/components/services/service-card-skeleton"
import { ServiceEmptyState } from "@/components/services/service-empty-state"
import { ServiceFilters } from "@/components/services/service-filters"
import type { ServiceSortValue } from "@/components/services/service-filters"
import { ServiceGrid } from "@/components/services/service-grid"
import { ServiceSearch } from "@/components/services/service-search"
import { apiUrl } from "@/lib/config/api"
import { SERVICE_CATEGORIES } from "@/lib/services"
import type { ServiceCategory } from "@/lib/services"
import type { PublicService } from "@/lib/types/service"

type LoadState = "idle" | "loading" | "error" | "success"

function BrowseServicesFallback() {
  return (
    <main className="relative">
      <section className="bg-background">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10">
          <div className="h-3 w-36 animate-pulse rounded-full bg-muted" />
          <div className="mt-5 h-11 w-full max-w-md animate-pulse rounded-2xl bg-muted" />
          <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded-full bg-muted" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <ServiceCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

function BrowseServicesWithParams() {
  const searchParams = useSearchParams()
  const initialCategories = React.useMemo(() => {
    const fromUrl = searchParams
      .getAll("category")
      .filter((value): value is ServiceCategory =>
        (SERVICE_CATEGORIES as readonly string[]).includes(value)
      )

    return [...new Set(fromUrl)]
  }, [searchParams])

  return (
    <BrowseServicesView
      key={initialCategories.join("|")}
      initialCategories={initialCategories}
    />
  )
}

export default function BrowseServicesPage() {
  return (
    <React.Suspense fallback={<BrowseServicesFallback />}>
      <BrowseServicesWithParams />
    </React.Suspense>
  )
}

function BrowseServicesView({
  initialCategories,
}: {
  initialCategories: ServiceCategory[]
}) {
  const [services, setServices] = React.useState<PublicService[]>([])
  const [state, setState] = React.useState<LoadState>("loading")
  const [error, setError] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [selectedCategories, setSelectedCategories] =
    React.useState<ServiceCategory[]>(initialCategories)
  const [location, setLocation] = React.useState("")
  const [sort, setSort] = React.useState<ServiceSortValue>("featured")
  const resultsRef = React.useRef<HTMLDivElement>(null)

  // Filtering happens live as the user types; submitting the form takes them
  // to the results and moves focus there for keyboard and screen readers.
  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    resultsRef.current?.focus({ preventScroll: true })
  }

  const loadServices = React.useCallback(
    async (signal?: AbortSignal): Promise<PublicService[]> => {
      const response = await fetch(apiUrl("/api/services"), {
        cache: "no-store",
        signal,
      })

      if (!response.ok) {
        throw new Error("Failed to load services")
      }

      const payload = (await response.json()) as {
        services?: PublicService[]
      }
      return payload.services ?? []
    },
    []
  )

  React.useEffect(() => {
    const controller = new AbortController()

    loadServices(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) {
          return
        }

        setServices(items)
        setState("success")
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return
        }

        setError(
          "We could not load the wedding services right now. Please try again."
        )
        setState("error")
      })

    return () => {
      controller.abort()
    }
  }, [loadServices])

  async function retryLoad() {
    setError("")
    setState("loading")

    try {
      setServices(await loadServices())
      setState("success")
    } catch {
      setError(
        "We could not load the wedding services right now. Please try again."
      )
      setState("error")
    }
  }

  const categories = React.useMemo(
    () => SERVICE_CATEGORIES.map((item) => item),
    []
  )

  const filteredServices = React.useMemo(() => {
    const query = search.trim().toLowerCase()
    const normalizedLocation = location.trim().toLowerCase()

    const sorted = [...services].sort((a, b) => {
      if (sort === "price-asc") {
        return a.price - b.price
      }

      if (sort === "price-desc") {
        return b.price - a.price
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })

    return sorted.filter((service) => {
      const matchesSearch =
        !query ||
        service.title.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.vendorName.toLowerCase().includes(query)

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(service.category)
      const matchesLocation =
        !normalizedLocation ||
        service.location.toLowerCase().includes(normalizedLocation)

      return matchesSearch && matchesCategory && matchesLocation
    })
  }, [services, search, selectedCategories, location, sort])

  function clearFilters() {
    setSearch("")
    setSelectedCategories([])
    setLocation("")
    setSort("featured")
  }

  return (
    <main className="relative">
      <section className="bg-background">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10">
          <header className="max-w-2xl">
            <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
              The Marketplace
            </p>
            <h1 className="mt-4 font-display text-[2.6rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3.4rem]">
              Browse Wedding Services
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore admin-approved wedding photography, florals, catering,
              venues and styling services — transparent pricing for your big
              day.
            </p>
            {state === "success" ? (
              <p className="mt-4 text-[0.68rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
                {services.length} approved wedding services
              </p>
            ) : null}
          </header>

          <div className="mt-10">
            <form
              onSubmit={handleSearchSubmit}
              className="rounded-[2rem] border border-border/70 bg-card/80 p-3 shadow-[0_18px_50px_-36px_rgba(42,38,34,0.45)] sm:p-4"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
                <div className="w-full lg:flex-1">
                  <ServiceSearch
                    value={search}
                    onChange={setSearch}
                    placeholder="Search by service, vendor or keyword..."
                    className="h-12"
                  />
                </div>

                <ServiceFilters
                  categories={categories}
                  category={
                    selectedCategories.length === 1 ? selectedCategories[0] : ""
                  }
                  onCategoryChange={(value) =>
                    setSelectedCategories(
                      value ? [value as ServiceCategory] : []
                    )
                  }
                  location={location}
                  onLocationChange={setLocation}
                  sort={sort}
                  onSortChange={setSort}
                  className="lg:flex-1"
                />

                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-all duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto lg:w-44"
                >
                  <Search aria-hidden className="size-4" />
                  Search
                </button>
              </div>
            </form>
          </div>

          {selectedCategories.length > 1 ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-[0.62rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Showing
              </span>
              {selectedCategories.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-gold-strong uppercase"
                >
                  {item}
                </span>
              ))}
              <button
                type="button"
                onClick={() => setSelectedCategories([])}
                className="text-[0.62rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
              >
                Clear category
              </button>
            </div>
          ) : null}

          <div
            ref={resultsRef}
            id="service-results"
            tabIndex={-1}
            className="scroll-mt-24 outline-none"
          >
          {state === "loading" ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <ServiceCardSkeleton key={index} />
              ))}
            </div>
          ) : null}

          {state === "error" ? (
            <div className="mt-12 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" />
              </span>
              <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
                We couldn&apos;t load services
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {error}
              </p>
              <button
                type="button"
                onClick={() => void retryLoad()}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Try again
              </button>
            </div>
          ) : null}

          {state === "success" && filteredServices.length > 0 ? (
            <div className="mt-12">
              <ServiceGrid services={filteredServices} />
            </div>
          ) : null}

          {state === "success" && filteredServices.length === 0 ? (
            <div className="mt-12">
              <ServiceEmptyState
                title="No services found"
                description="We could not find any services matching your search. Try adjusting or clearing the filters."
                onClear={clearFilters}
              />
            </div>
          ) : null}
          </div>
        </div>
      </section>
    </main>
  )
}
