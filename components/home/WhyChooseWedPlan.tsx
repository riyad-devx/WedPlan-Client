"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { ROUTES } from "@/components/navbar/nav-config"

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Curated & Admin-Vetted Vendors",
    description:
      "Every listing is reviewed by our team before it goes live, so you only ever browse trusted, verified professionals.",
  },
  {
    icon: CircleDollarSign,
    title: "Transparent Pricing & Instant Requests",
    description:
      "See clear starting prices up front and send a booking request in seconds — no back-and-forth guesswork.",
  },
  {
    icon: LayoutDashboard,
    title: "Dedicated Role Dashboards",
    description:
      "Couples, vendors, and admins each get a focused workspace to manage bookings, listings, and approvals.",
  },
  {
    icon: BadgeCheck,
    title: "Verified Premium Vendor Badges",
    description:
      "Premium partners are clearly marked, helping you spot the studios that have earned elevated status at a glance.",
  },
] as const

const STEPS = [
  "Discover Curated Services",
  "Send a Booking Request",
  "Track & Celebrate",
] as const

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
}

export function WhyChooseWedPlan({ className }: { className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="why-wedplan-title"
        className={className ?? "bg-background"}
      >
        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-14">
            <div>
              <motion.header
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="max-w-2xl"
              >
                <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
                  Why WedPlan
                </p>
                <h2
                  id="why-wedplan-title"
                  className="mt-4 font-display text-[2.4rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3rem]"
                >
                  Planning, without the{" "}
                  <span className="text-gold-strong italic">guesswork</span>
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  One calm, considered place to find your people — with the
                  safeguards, clarity, and support a once-in-a-lifetime
                  celebration deserves.
                </p>
              </motion.header>

              <motion.ul
                variants={listVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                className="mt-10 grid gap-5 sm:grid-cols-2"
              >
                {BENEFITS.map((benefit) => (
                  <motion.li
                    key={benefit.title}
                    variants={itemVariants}
                    className="group rounded-2xl border border-border/70 bg-card p-6 shadow-[0_18px_45px_-38px_rgba(42,38,34,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 hover:shadow-[0_26px_55px_-32px_rgba(176,141,87,0.45)] dark:shadow-[0_20px_50px_-34px_rgba(0,0,0,0.9)]"
                  >
                    <span className="grid size-11 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold-strong transition-colors duration-300 group-hover:bg-gold/20">
                      <benefit.icon
                        aria-hidden
                        className="size-5"
                        strokeWidth={1.7}
                      />
                    </span>
                    <h3 className="mt-4 font-display text-xl leading-snug font-semibold tracking-tight text-foreground">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </motion.li>
                ))}
              </motion.ul>
            </div>

            <motion.aside
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: "easeOut", delay: 0.12 }}
              className="relative isolate overflow-hidden rounded-[2rem] border border-[#e2c690]/25 bg-gradient-to-br from-[#2b1c16] via-[#241812] to-[#3a241c] p-7 text-[#f6ecdb] shadow-[0_30px_70px_-40px_rgba(42,20,16,0.9)] sm:p-8"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-[#c6a46b]/20 blur-3xl"
              />

              <span className="inline-flex items-center gap-2 rounded-full border border-[#e7d3ae]/35 bg-white/[0.05] px-3.5 py-1.5 text-[0.6rem] font-semibold tracking-[0.18em] text-[#e8d2a8] uppercase backdrop-blur-sm">
                <Sparkles aria-hidden className="size-3.5" />
                For Wedding Businesses
              </span>

              <h3 className="mt-5 font-display text-[1.9rem] leading-[1.1] font-medium tracking-tight text-[#fbf6ec] sm:text-[2.1rem]">
                Grow Your Studio With{" "}
                <span className="text-[#e2c690] italic">WedPlan Premium</span>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#e8dcc8]/80">
                Stand out with a verified premium badge, priority placement, and
                a profile built to turn browsing couples into booked clients.
              </p>

              <ol className="mt-7 space-y-4">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex items-center gap-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#e2c690]/40 bg-[#e2c690]/10 font-numeric text-[0.7rem] font-semibold tracking-wider text-[#e2c690] tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-medium text-[#f2e7d5]">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <Link
                href="/dashboard/vendor/subscription"
                className="group mt-8 inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#e2c690] via-[#d0ab72] to-[#b08d57] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#221a12] uppercase shadow-[0_18px_40px_-18px_rgba(198,164,107,0.6)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-18px_rgba(198,164,107,0.8)] focus-visible:ring-2 focus-visible:ring-[#f0e0c2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#241812] active:translate-y-0"
              >
                Explore Premium Plans
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>

              <p className="mt-4 text-center text-[0.7rem] text-[#e8dcc8]/60">
                New to WedPlan?{" "}
                <Link
                  href={ROUTES.signUp}
                  className="font-medium text-[#e8d2a8] underline-offset-4 transition-colors hover:text-[#f6ecdb] hover:underline focus-visible:ring-2 focus-visible:ring-[#e2c690]/50 focus-visible:outline-none"
                >
                  Create a vendor account
                </Link>
              </p>
            </motion.aside>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
