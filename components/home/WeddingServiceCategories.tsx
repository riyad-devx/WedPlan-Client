"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import type { ServiceCategory } from "@/lib/services"
import { cn } from "@/lib/utils"

type CategoryCard = {
  label: string
  description: string
  image: string
  imageAlt: string
  /** Existing service category values this card links to. */
  categories: ServiceCategory[]
}

const CATEGORY_CARDS: CategoryCard[] = [
  {
    label: "Photography & Videography",
    description: "Cinematic films and timeless portraits",
    image: "/images/wedding/categories/photography-videography.jpg",
    imageAlt: "Photographer holding a professional camera at golden hour",
    categories: ["Photography", "Videography"],
  },
  {
    label: "Wedding Venues",
    description: "Grand halls, garden lawns, and intimate spaces",
    image: "/images/wedding/categories/wedding-venues.jpg",
    imageAlt: "Elegant wedding reception hall set with round tables",
    categories: ["Venues"],
  },
  {
    label: "Decoration & Florist",
    description: "Floral artistry and breathtaking styling",
    image: "/images/wedding/categories/decoration-florist.jpg",
    imageAlt: "Wedding ceremony gazebo decorated with fresh flowers",
    categories: ["Decoration & Florals"],
  },
  {
    label: "Catering Services",
    description: "Menus crafted to delight every guest",
    image: "/images/wedding/categories/catering.jpg",
    imageAlt: "Wedding buffet station with freshly prepared dishes",
    categories: ["Catering"],
  },
  {
    label: "Makeup & Styling",
    description: "Bridal beauty that lasts the whole celebration",
    image: "/images/wedding/categories/makeup-styling.jpg",
    imageAlt: "Makeup palette and brushes for bridal styling",
    categories: ["Makeup & Hair"],
  },
  {
    label: "Wedding Fashion",
    description: "Gowns, sherwanis, and finishing touches",
    image: "/images/wedding/categories/wedding-fashion.jpg",
    imageAlt: "Bride in a white lace gown beside the groom in a suit",
    categories: ["Attire & Styling"],
  },
  {
    label: "Music & DJ",
    description: "Live bands, DJs, and sound that fills the room",
    image: "/images/wedding/categories/music-dj.jpg",
    imageAlt: "DJ mixing music on a lit deck at a wedding reception",
    categories: ["Music & DJ"],
  },
  {
    label: "Wedding Planning",
    description: "Calendars, checklists, and calm coordination",
    image: "/images/wedding/categories/wedding-planning.jpg",
    imageAlt: "Wedding planner notebook open to a venue checklist",
    categories: ["Wedding Planning"],
  },
  {
    label: "Invitations & Stationery",
    description: "Save-the-dates, menus, and hand-lettered details",
    image: "/images/wedding/categories/invitations-stationery.jpg",
    imageAlt: "Gold wedding invitations and save-the-date cards on silk",
    categories: ["Invitations & Stationery"],
  },
  {
    label: "Transportation",
    description: "Elegant arrivals and guest transfers",
    image: "/images/wedding/categories/transportation.jpg",
    imageAlt: "White wedding car decorated with fresh flowers",
    categories: ["Transportation"],
  },
  {
    label: "Other",
    description: "Favors, fireworks, and finishing extras",
    image: "/images/wedding/categories/other.jpg",
    imageAlt: "Newlyweds walking through a sparkler send-off",
    categories: ["Other"],
  },
]

function categoryHref(categories: ServiceCategory[]) {
  const params = new URLSearchParams()

  for (const category of categories) {
    params.append("category", category)
  }

  return `/services?${params.toString()}`
}

const gridVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
}

export function WeddingServiceCategories({
  className,
}: {
  className?: string
}) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="wedding-categories-title"
        className={cn("border-y border-border/60 bg-secondary/40", className)}
      >
        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
              Service Categories
            </p>
            <h2
              id="wedding-categories-title"
              className="mt-4 font-display text-[2.4rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3rem]"
            >
              Every detail,{" "}
              <span className="text-gold-strong italic">
                beautifully covered
              </span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              From the first photograph to the final dance, discover the trusted
              professionals who bring every part of your celebration to life.
            </p>
          </motion.header>

          <motion.div
            variants={gridVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CATEGORY_CARDS.map((card) => (
              <motion.div
                key={card.label}
                variants={cardVariants}
                className="h-full"
              >
                <Link
                  href={categoryHref(card.categories)}
                  className="group relative isolate flex aspect-[5/4] min-h-[15rem] overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-[0_20px_50px_-36px_rgba(42,38,34,0.55)] transition-all duration-300 outline-none hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_28px_60px_-30px_rgba(176,141,87,0.55)] focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.85)] dark:hover:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]"
                >
                  <Image
                    src={card.image}
                    alt={card.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-[#120d09]/94 via-[#120d09]/45 to-[#120d09]/5 transition-opacity duration-300 group-hover:from-[#120d09]/96"
                  />

                  <div className="relative mt-auto flex w-full items-end justify-between gap-4 p-5 sm:p-6">
                    <div className="min-w-0">
                      <h3 className="font-display text-[1.55rem] leading-tight font-medium text-[#fbf6ec] sm:text-[1.7rem]">
                        {card.label}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#e8dcc8]/80">
                        {card.description}
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full border border-[#e7d3ae]/45 bg-white/[0.06] text-[#e2c690] backdrop-blur-sm transition-all duration-300 group-hover:border-[#e2c690] group-hover:bg-[#e2c690] group-hover:text-[#221a12]"
                    >
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  )
}
