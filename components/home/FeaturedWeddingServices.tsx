"use client"

import * as React from "react"
import Link from "next/link"
import { AlertCircle, ArrowRight, RefreshCw } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { ROUTES } from "@/components/navbar/nav-config"
import { ServiceCard } from "@/components/services/service-card"
import { ServiceCardSkeleton } from "@/components/services/service-card-skeleton"
import { apiUrl } from "@/lib/config/api"
import type { PublicService } from "@/lib/types/service"

const FEATURED_COUNT = 6

const gridVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.09, delayChildren: 0.08 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
}

type LoadState = "loading" | "error" | "success"

export function FeaturedWeddingServices({ className }: { className?: string }) {
  const [services, setServices] = React.useState<PublicService[]>([])
  const [state, setState] = React.useState<LoadState>("loading")
  const [reloadKey, setReloadKey] = React.useState(0)

  React.useEffect(() => {
    let active = true

    async function load() {
      try {
        const response = await fetch(apiUrl("/api/services"), {
          cache: "no-store",
        })

        if (!response.ok) {
          throw new Error("Unable to load services")
        }

        const payload = (await response.json()) as {
          services?: PublicService[]
        }

        // The public API only returns approved and active listings.
        const approved = [...(payload.services ?? [])].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )

        if (!active) {
          return
        }

        setServices(approved.slice(0, FEATURED_COUNT))
        setState("success")
      } catch {
        if (active) {
          setState("error")
        }
      }
    }

    load()

    return () => {
      active = false
    }
  }, [reloadKey])

  if (state === "success" && services.length === 0) {
    return null
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="featured-services-title"
        className={className ?? "bg-background"}
      >
        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <motion.header
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="max-w-2xl text-center sm:text-left"
            >
              <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
                Featured Services
              </p>
              <h2
                id="featured-services-title"
                className="mt-4 font-display text-[2.4rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3rem]"
              >
                Handpicked for your{" "}
                <span className="text-gold-strong italic">big day</span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                A few admin-approved favourites our couples love this season —
                real studios, transparent pricing, and effortless booking.
              </p>
            </motion.header>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
              className="shrink-0 text-center sm:text-right"
            >
              <Link
                href={ROUTES.services}
                className="group inline-flex items-center gap-2 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase underline-offset-4 transition-colors hover:text-gold-strong focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
              >
                View All Services
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </div>

          <motion.div
            variants={gridVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {state === "loading" ? (
              Array.from({ length: FEATURED_COUNT }, (_, index) => (
                <ServiceCardSkeleton key={index} />
              ))
            ) : state === "error" ? (
              <div className="col-span-full rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
                  <AlertCircle className="size-6" />
                </span>
                <h2 className="mt-5 font-heading text-2xl font-semibold text-foreground">
                  We couldn&apos;t load featured services
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  The featured services could not be loaded right now.
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-xl border border-border bg-background/70 px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-foreground uppercase transition-all duration-200 outline-none hover:border-gold/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <RefreshCw aria-hidden className="size-4" />
                  Try again
                </button>
              </div>
            ) : (
              services.map((service) => (
                <motion.div
                  key={service.id}
                  variants={cardVariants}
                  className="h-full"
                >
                  <ServiceCard service={service} />
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
