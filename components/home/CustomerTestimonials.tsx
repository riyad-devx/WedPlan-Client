"use client"

import { CalendarDays, MapPin, Quote } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

type Testimonial = {
  quote: string
  name: string
  location: string
  date: string
}

// Illustrative demo content — clearly labelled as such in the UI below.
const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We found our photographer, florist, and venue in a single afternoon. Every vendor we contacted replied with clear pricing, and the whole day felt like us.",
    name: "Ayesha & Rahim",
    location: "Ontario, Canada",
    date: "14 February 2026",
  },
  {
    quote:
      "The booking request flow kept everything in one place. No lost messages, no surprises — just thoughtful professionals who understood exactly what we wanted.",
    name: "Nusrat & Tanvir",
    location: "New York, USA",
    date: "8 November 2025",
  },
  {
    quote:
      "Knowing every listing was admin-vetted gave our families real peace of mind. The premium badges helped us shortlist studios with confidence.",
    name: "Farhana & Imran",
    location: "London, UK",
    date: "27 December 2025",
  },
]

const gridVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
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

export function CustomerTestimonials({ className }: { className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="customer-testimonials-title"
        className={className ?? "border-y border-border/60 bg-secondary/40"}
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
              Customer Testimonials
            </p>
            <h2
              id="customer-testimonials-title"
              className="mt-4 font-display text-[2.4rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3rem]"
            >
              Loved by couples,{" "}
              <span className="text-gold-strong italic">
                trusted by vendors
              </span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              A few words from the celebrations that started right here on
              WedPlan.
            </p>
          </motion.header>

          <motion.ul
            variants={gridVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {TESTIMONIALS.map((testimonial) => (
              <motion.li
                key={testimonial.name}
                variants={cardVariants}
                className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-7 shadow-[0_22px_55px_-42px_rgba(42,38,34,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-[0_30px_60px_-36px_rgba(176,141,87,0.4)] dark:shadow-[0_24px_60px_-38px_rgba(0,0,0,0.9)]"
              >
                <Quote
                  aria-hidden
                  className="size-8 text-gold/60"
                  strokeWidth={1.4}
                />
                <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-foreground/85">
                  &ldquo;{testimonial.quote}&rdquo;
                </blockquote>

                <div className="mt-6 border-t border-border/70 pt-5">
                  <p className="font-display text-lg font-semibold tracking-tight text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin aria-hidden className="size-3.5 shrink-0" />
                    {testimonial.location}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays aria-hidden className="size-3.5 shrink-0" />
                    {testimonial.date}
                  </p>
                </div>
              </motion.li>
            ))}
          </motion.ul>

          <p className="mt-8 text-center text-[0.7rem] tracking-wide text-muted-foreground/80 italic">
            Sample testimonials shown for demonstration purposes.
          </p>
        </div>
      </section>
    </MotionConfig>
  )
}
