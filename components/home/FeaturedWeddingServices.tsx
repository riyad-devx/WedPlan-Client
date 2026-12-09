"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { ROUTES } from "@/components/navbar/nav-config"
import { ServiceCard } from "@/components/services/service-card"
import { ServiceCardSkeleton } from "@/components/services/service-card-skeleton"
import { apiUrl } from "@/lib/config/api"
import type { Service } from "@/lib/types/service"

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
  const [services, setServices] = React.useState<Service[]>([])
  const [state, setState] = React.useState<LoadState>("loading")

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

        const payload = (await response.json()) as { services?: Service[] }

        // The public API already filters, but keep the guard so pending,
        // rejected, or inactive listings can never reach the homepage.
        const approved = (payload.services ?? []).filter(
          (service) =>
            service.status === "approved" && service.isActive === true
        )

        approved.sort((a, b) => {
          const premiumDelta =
            Number(b.plan === "premium") - Number(a.plan === "premium")

          if (premiumDelta !== 0) {
            return premiumDelta
          }

          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
        })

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
  }, [])

  if (state === "error" || (state === "success" && services.length === 0)) {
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
            {state === "loading"
              ? Array.from({ length: FEATURED_COUNT }, (_, index) => (
                  <ServiceCardSkeleton key={index} />
                ))
              : services.map((service) => (
                  <motion.div
                    key={service.id}
                    variants={cardVariants}
                    className="h-full"
                  >
                    <ServiceCard service={service} />
                  </motion.div>
                ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
