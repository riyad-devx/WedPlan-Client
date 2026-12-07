import Link from "next/link"
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react"

import { ROUTES } from "@/components/navbar/nav-config"
import { SiteLogo } from "@/components/navbar/site-logo"
import { cn } from "@/lib/utils"

/**
 * No verified WedPlan contact details exist in this repository yet.
 * Add the real values here to render them. Empty values fall back to
 * the contact page rather than showing invented information.
 */
const CONTACT: {
  email: string
  phone: string
  location: string
} = {
  email: "",
  phone: "",
  location: "",
}

/**
 * No WedPlan social profile URLs exist in this repository yet.
 * These canonical platform links are safe defaults. Replace each href
 * with the real profile URL when it is available.
 */
const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://www.facebook.com", icon: FacebookIcon },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: InstagramIcon,
  },
  {
    label: "Pinterest",
    href: "https://www.pinterest.com",
    icon: PinterestIcon,
  },
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: LinkedInIcon },
] as const

const QUICK_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "Browse Services", href: ROUTES.services },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const

type ContactItem = {
  label: string
  value: string
  href?: string
  icon: LucideIcon
}

function getContactItems(): ContactItem[] {
  return [
    {
      label: "Email",
      value: CONTACT.email || "Send us a message",
      href: CONTACT.email ? `mailto:${CONTACT.email}` : "/contact",
      icon: Mail,
    },
    {
      label: "Phone",
      value: CONTACT.phone || "Request a callback",
      href: CONTACT.phone
        ? `tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`
        : "/contact",
      icon: Phone,
    },
    {
      label: "Location",
      value: CONTACT.location || "Visit our contact page",
      href: CONTACT.location ? undefined : "/contact",
      icon: MapPin,
    },
  ]
}

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <h2 className="text-[0.62rem] font-semibold tracking-[0.3em] text-gold-strong uppercase">
        {title}
      </h2>
      {children}
    </div>
  )
}

function FooterLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="group/link inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span className="relative">
        {children}
        <span
          aria-hidden
          className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-200 group-hover/link:scale-x-100"
        />
      </span>
      <ArrowUpRight
        aria-hidden
        className="size-3 -translate-x-1 text-gold opacity-0 transition-all duration-200 group-hover/link:translate-x-0 group-hover/link:opacity-100"
      />
    </Link>
  )
}

function ContactLink({ item }: { item: ContactItem }) {
  const Icon = item.icon

  const content = (
    <>
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-border/70 bg-background/40 text-gold-strong transition-colors duration-200 group-hover/contact:border-gold/40 group-hover/contact:bg-gold/10">
        <Icon aria-hidden className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.58rem] font-medium tracking-[0.22em] text-muted-foreground uppercase">
          {item.label}
        </span>
        <span className="mt-0.5 block truncate text-sm text-foreground transition-colors duration-200 group-hover/contact:text-gold-strong">
          {item.value}
        </span>
      </span>
    </>
  )

  const className =
    "group/contact flex items-start gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

  if (!item.href) {
    return <div className={className}>{content}</div>
  }

  if (item.href.startsWith("/")) {
    return (
      <Link href={item.href} className={className}>
        {content}
      </Link>
    )
  }

  return (
    <a href={item.href} className={className}>
      {content}
    </a>
  )
}

export function Footer() {
  const contactItems = getContactItems()

  return (
    <footer className="relative w-full overflow-hidden border-t border-border/70 bg-secondary">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-gold/10 blur-3xl dark:bg-gold/[0.06]"
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.15fr_1fr] lg:gap-12">
          <div className="sm:col-span-2 lg:col-span-1">
            <SiteLogo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Thoughtful tools and trusted vendors for a wedding that feels
              entirely yours.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 text-[0.62rem] font-semibold tracking-[0.32em] text-gold-strong uppercase">
              <span aria-hidden className="h-px w-6 bg-gold/60" />
              Made for Love
            </p>
          </div>

          <FooterColumn title="Explore">
            <ul className="mt-4 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn title="Contact">
            <ul className="mt-4 space-y-3">
              {contactItems.map((item) => (
                <li key={item.label}>
                  <ContactLink item={item} />
                </li>
              ))}
            </ul>
          </FooterColumn>

          <FooterColumn title="Follow" className="sm:col-span-2 lg:col-span-1">
            <div className="mt-4 flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} (opens in a new tab)`}
                    className="group/social grid size-10 place-items-center rounded-full border border-border/70 bg-background/40 text-muted-foreground transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-gold/50 hover:bg-gold/10 hover:text-gold-strong focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0"
                  >
                    <Icon className="size-4" />
                  </a>
                )
              })}
            </div>
            <p className="mt-4 max-w-[16rem] text-xs leading-relaxed text-muted-foreground">
              Wedding inspiration, new vendors and quiet planning notes.
            </p>
          </FooterColumn>
        </div>

        <div className="relative mt-12 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 WedPlan.</p>
          <p>All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={cn(className)}
    >
      <path d="M13.5 21v-7.5h2.5l.4-2.9h-2.9V8.7c0-.84.23-1.41 1.44-1.41H16.5V4.7c-.27-.04-1.2-.11-2.28-.11-2.26 0-3.8 1.38-3.8 3.91v2.18H7.9v2.9h2.52V21h3.08Z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      className={cn(className)}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function PinterestIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={cn(className)}
    >
      <path d="M12 2a10 10 0 0 0-3.64 19.31c-.09-.79-.17-2 .03-2.86.18-.78 1.16-4.95 1.16-4.95s-.3-.59-.3-1.47c0-1.38.8-2.41 1.8-2.41.85 0 1.26.64 1.26 1.4 0 .85-.54 2.13-.82 3.31-.23.99.5 1.8 1.48 1.8 1.78 0 3.15-1.88 3.15-4.59 0-2.4-1.72-4.08-4.18-4.08-2.85 0-4.52 2.14-4.52 4.35 0 .86.33 1.78.74 2.28.08.1.09.19.07.29-.08.32-.25 1-.28 1.14-.04.18-.15.22-.34.13-1.26-.59-2.05-2.43-2.05-3.91 0-3.18 2.31-6.1 6.66-6.1 3.5 0 6.22 2.49 6.22 5.82 0 3.47-2.19 6.27-5.23 6.27-1.02 0-1.98-.53-2.31-1.16l-.63 2.4c-.23.88-.85 1.98-1.27 2.65A10 10 0 1 0 12 2Z" />
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={cn(className)}
    >
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-2.97-1.81-2.97-1.81 0-2.09 1.41-2.09 2.87V21h-4V9Z" />
    </svg>
  )
}

export default Footer
