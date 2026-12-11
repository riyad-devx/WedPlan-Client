"use client"

import * as React from "react"
import { ImageOff } from "lucide-react"

import { SafeImage } from "@/components/ui/safe-image"
import { cn } from "@/lib/utils"

export function ServiceGallery({
  images,
  title,
  category,
}: {
  images: string[]
  title: string
  category: string
}) {
  const gallery = React.useMemo(
    () => images.filter((image) => Boolean(image?.trim())),
    [images],
  )
  const [activeIndex, setActiveIndex] = React.useState(0)

  const current = gallery[activeIndex] ?? gallery[0] ?? null

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border/70 bg-muted">
        <SafeImage
          src={current}
          alt={title}
          className="size-full object-cover"
          fallback={
            <div className="grid size-full place-items-center bg-muted">
              <ImageOff className="size-8 text-muted-foreground" />
            </div>
          }
        />

        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-[#722F37] uppercase shadow-sm backdrop-blur-sm">
          {category}
        </span>
      </div>

      {gallery.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show image ${index + 1} of ${gallery.length}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                index === activeIndex
                  ? "border-[#722F37]"
                  : "border-transparent opacity-70 hover:opacity-100",
              )}
            >
              <SafeImage
                src={image}
                alt=""
                className="size-full object-cover"
                fallback={
                  <div className="grid size-full place-items-center bg-muted">
                    <ImageOff className="size-4 text-muted-foreground" />
                  </div>
                }
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
