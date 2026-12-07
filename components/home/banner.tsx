import Image from "next/image"
import Link from "next/link"
import { Fragment } from "react"
import {
  ArrowRight,
  Gem,
  Headphones,
  Play,
  Search,
  Sparkles,
  Users,
} from "lucide-react"

import { ROUTES } from "@/components/navbar/nav-config"
import { cn } from "@/lib/utils"

const VENUE_IMAGE = "/images/wedding/hero-venue.jpg"
const ARCH_IMAGE = "/images/wedding/hero-ceremony.jpg"
const COUPLE_IMAGE = "/images/wedding/hero-couple.jpg"

const VENDOR_ROUTE = "/dashboard/vendor"

const DESCRIPTION =
  "Discover admin-vetted wedding professionals, breathtaking venues, floral designers, gourmet caterers, and bridal stylists — compare transparent pricing and send booking requests effortlessly."

const STATS = [
  { icon: Gem, value: "6+", label: "Curated Categories" },
  { icon: Users, value: "100%", label: "Vetted Listings" },
  { icon: Headphones, value: "Direct", label: "Booking Tracking" },
] as const

export function Banner({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="hero-title"
      className={cn(
        "relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#14100c] text-[#f8f1e4] lg:min-h-[680px]",
        className
      )}
    >
      <Image
        src={VENUE_IMAGE}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="scale-105 object-cover object-[50%_55%] blur-[1.5px] brightness-[0.95] saturate-[0.92] sepia-[0.12]"
      />

      <div aria-hidden className="absolute inset-0 bg-[#120d09]/30" />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-[#120d09]/95 via-[#120d09]/70 to-[#120d09]/5"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-[#0e0a07]/90 via-transparent to-[#0e0a07]/50"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-[-10%] size-[26rem] rounded-full bg-[#c6a46b]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 lg:px-10 lg:py-12">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-10">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <p className="inline-flex animate-hero-rise items-center gap-2 rounded-full border border-[#e7d3ae]/35 bg-[#1a120c]/40 px-4 py-2 text-[0.72rem] font-medium tracking-[0.01em] text-[#f4e8d3] backdrop-blur-md [animation-delay:80ms] motion-reduce:animate-none">
              <Sparkles
                aria-hidden
                className="size-3.5 shrink-0 text-[#e2c690]"
              />
              Trusted by Couples &amp; Wedding Artisans
            </p>

            <h1
              id="hero-title"
              className="mt-6 animate-hero-rise font-display text-[clamp(2.5rem,4.2vw,3.8rem)] leading-[1.04] font-medium tracking-[-0.02em] text-[#fbf6ec] [animation-delay:160ms] motion-reduce:animate-none"
            >
              <span className="block">
                Craft Your{" "}
                <span className="text-[#e2c690] italic">Unforgettable</span>
              </span>
              <span className="block">Wedding Celebration</span>
            </h1>

            <p className="mt-6 max-w-[35rem] animate-hero-rise text-[0.95rem] leading-[1.75] text-pretty text-[#efe5d4]/85 [animation-delay:240ms] motion-reduce:animate-none sm:text-base">
              {DESCRIPTION}
            </p>

            <div className="mt-8 flex w-full animate-hero-rise flex-col items-center gap-3 [animation-delay:320ms] motion-reduce:animate-none sm:w-auto sm:flex-row">
              <Link
                href={ROUTES.services}
                className="group inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-[#e2c690] via-[#d0ab72] to-[#b08d57] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#221a12] uppercase shadow-[0_18px_40px_-16px_rgba(198,164,107,0.65)] transition-all duration-200 outline-none hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-18px_rgba(198,164,107,0.85)] focus-visible:ring-2 focus-visible:ring-[#f0e0c2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14100c] active:translate-y-0 sm:w-auto"
              >
                <Search aria-hidden className="size-4" strokeWidth={2.2} />
                Explore Wedding Services
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                href={VENDOR_ROUTE}
                className="group inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#efe5d4]/30 bg-white/[0.04] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#f4ead9] uppercase backdrop-blur-md transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-[#e7d3ae]/60 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-[#f0e0c2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14100c] active:translate-y-0 sm:w-auto"
              >
                <span
                  aria-hidden
                  className="grid size-6 place-items-center rounded-full border border-[#e7d3ae]/50 text-[#e7d3ae]"
                >
                  <Play className="size-2.5 translate-x-px fill-current" />
                </span>
                Join as a Vendor
              </Link>
            </div>

            <dl className="mt-10 flex animate-hero-rise flex-wrap items-center justify-center gap-x-5 gap-y-4 [animation-delay:400ms] motion-reduce:animate-none lg:justify-start">
              {STATS.map((stat, index) => (
                <Fragment key={stat.label}>
                  {index > 0 ? (
                    <span
                      aria-hidden
                      className="hidden h-9 w-px bg-white/15 sm:block"
                    />
                  ) : null}
                  <div className="flex items-center gap-2.5 text-left">
                    <stat.icon
                      aria-hidden
                      className="size-5 shrink-0 text-[#e2c690] sm:size-6"
                      strokeWidth={1.5}
                    />
                    <div>
                      <dd className="text-base leading-none font-semibold text-[#fbf6ec] sm:text-lg">
                        {stat.value}
                      </dd>
                      <dt className="mt-1.5 text-[0.6rem] tracking-[0.12em] text-[#e8dcc8]/75 sm:text-[0.66rem]">
                        {stat.label}
                      </dt>
                    </div>
                  </div>
                </Fragment>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto h-[380px] w-full max-w-[340px] sm:h-[450px] sm:max-w-[420px] lg:h-[540px] lg:max-w-[500px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-8 top-8 bottom-10 rounded-[3rem] border border-[#e7d3ae]/20"
            />

            <div className="group absolute top-1 left-0 w-[72%] -rotate-2 animate-hero-scale transition-transform duration-500 hover:-translate-y-1 hover:rotate-0 motion-reduce:animate-none">
              <div className="rounded-[1.9rem] bg-gradient-to-br from-[#fdf8ee] via-[#f6e9d2] to-[#d8bc8a] p-[6px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]">
                <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem]">
                  <Image
                    src={ARCH_IMAGE}
                    alt="Elegant outdoor wedding ceremony arch dressed with white and blush flowers"
                    fill
                    sizes="(max-width: 1024px) 46vw, 360px"
                    className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a1a10]/30 via-transparent to-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="group absolute right-0 bottom-0 w-[51%] -rotate-[7deg] animate-hero-rise transition-transform duration-500 [animation-delay:360ms] hover:-translate-y-1 hover:rotate-0 motion-reduce:animate-none">
              <div className="rounded-[1.5rem] bg-gradient-to-br from-[#fdf8ee] via-[#f6e9d2] to-[#d8bc8a] p-[6px] shadow-[0_35px_70px_-25px_rgba(0,0,0,0.85)]">
                <div className="relative aspect-[2/3] overflow-hidden rounded-[1.15rem]">
                  <Image
                    src={COUPLE_IMAGE}
                    alt="Bride and groom in traditional Indian wedding attire sharing a joyful moment"
                    fill
                    sizes="(max-width: 1024px) 34vw, 255px"
                    className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <svg
        aria-hidden
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full text-[#e2c690]/45"
      >
        <path
          d="M0 58C220 92 430 12 700 38C960 63 1130 24 1440 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    </section>
  )
}

export default Banner
