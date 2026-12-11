"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"

/** Small client island: the 403 page itself is a server component. */
export function GoBackButton() {
  const router = useRouter()

  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => router.back()}
      className="h-12 w-full rounded-xl border-border bg-background/70 px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
    >
      <ArrowLeft aria-hidden className="size-4" />
      Go Back
    </Button>
  )
}
