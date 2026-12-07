"use client"

import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"

export type ServiceSortValue = "featured" | "price-asc" | "price-desc"

export const SERVICE_SORT_OPTIONS: {
  value: ServiceSortValue
  label: string
}[] = [
  { value: "featured", label: "Featured & Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
]

export function ServiceFilters({
  categories,
  category,
  onCategoryChange,
  location,
  onLocationChange,
  sort,
  onSortChange,
  className,
}: {
  categories: string[]
  category: string
  onCategoryChange: (value: string) => void
  location: string
  onLocationChange: (value: string) => void
  sort: ServiceSortValue
  onSortChange: (value: ServiceSortValue) => void
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3 sm:w-auto sm:flex-1 sm:flex-row sm:items-end",
        className,
      )}
    >
      <div className="w-full sm:min-w-[180px] sm:flex-1">
        <label
          htmlFor="service-category-filter"
          className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
        >
          Category
        </label>
        <div className="relative">
          <select
            id="service-category-filter"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="h-12 w-full appearance-none rounded-2xl border border-border bg-background/70 pr-10 pl-3 text-sm text-foreground shadow-sm outline-none transition-all focus:border-gold focus:ring-4 focus:ring-gold/15"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </div>

      <div className="w-full sm:min-w-[180px] sm:flex-1">
        <label
          htmlFor="service-location-filter"
          className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
        >
          Location
        </label>
        <input
          id="service-location-filter"
          type="search"
          value={location}
          onChange={(event) => onLocationChange(event.target.value)}
          placeholder="e.g. Dhaka"
          className="h-12 w-full rounded-2xl border border-border bg-background/70 px-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground/60 focus:border-gold focus:ring-4 focus:ring-gold/15"
        />
      </div>

      <div className="w-full sm:min-w-[200px] sm:flex-1">
        <label
          htmlFor="service-sort-filter"
          className="text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase"
        >
          Sort by
        </label>
        <div className="relative">
          <select
            id="service-sort-filter"
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as ServiceSortValue)
            }
            className="h-12 w-full appearance-none rounded-2xl border border-border bg-background/70 pr-10 pl-3 text-sm text-foreground shadow-sm outline-none transition-all focus:border-gold focus:ring-4 focus:ring-gold/15"
          >
            {SERVICE_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>
      </div>
    </div>
  )
}
