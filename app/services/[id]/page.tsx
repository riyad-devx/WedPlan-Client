import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, Lock, MapPin } from "lucide-react"

import { BookingForm } from "@/components/services/booking-form"
import { ServiceGallery } from "@/components/services/service-gallery"
import { auth } from "@/lib/auth"
import { getServiceById } from "@/lib/services-server"

export const metadata: Metadata = {
  title: "Wedding Service | WedPlan",
}

export const dynamic = "force-dynamic"

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(`/sign-in?callbackURL=${encodeURIComponent(`/services/${id}`)}`)
  }

  const service = await getServiceById(id)

  if (!service) {
    notFound()
  }

  if (service.status !== "approved" || !service.isActive) {
    return (
      <main className="bg-background">
        <div className="mx-auto w-full max-w-[720px] px-5 py-24 text-center sm:px-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-[#722F37]/25 bg-[#722F37]/8 text-[#722F37]">
            <Lock className="size-6" />
          </span>
          <h1 className="mt-6 font-display text-[2.1rem] leading-tight font-semibold tracking-tight text-foreground">
            This service isn&apos;t available
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            This listing may be pending approval or no longer active. Only
            approved and active services can be viewed and booked.
          </p>
          <Link
            href="/services"
            className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-[#722F37] px-6 text-[0.66rem] font-semibold tracking-[0.16em] text-[#F7EFE2] uppercase transition-colors duration-200 outline-none hover:bg-[#5E2630] focus-visible:ring-2 focus-visible:ring-[#722F37]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Browse services
          </Link>
        </div>
      </main>
    )
  }

  const restriction =
    session.user.role === "admin"
      ? "Admins cannot submit customer booking requests. Sign in with a customer account to book a vendor."
      : session.user.id === service.vendorId
        ? "You cannot book your own service. Book as a customer to reserve another vendor."
        : null

  return (
    <main className="bg-background">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase transition-colors duration-200 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to Browse Services
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-6">
            <ServiceGallery
              images={service.images}
              title={service.title}
              category={service.category}
            />

            <article className="rounded-2xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-40px_rgba(42,38,34,0.45)] sm:p-8 dark:shadow-[0_26px_70px_-38px_rgba(0,0,0,0.9)]">
              <h1 className="font-display text-[2.1rem] leading-[1.08] font-semibold tracking-tight text-foreground sm:text-[2.7rem]">
                {service.title}
              </h1>

              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4 shrink-0 text-[#722F37] dark:text-[#E9BFC5]" />
                {service.location}
              </p>

              <div className="mt-6 inline-flex flex-col items-start rounded-xl bg-[#722F37]/8 px-5 py-3.5 dark:bg-[#722F37]/25">
                <span className="text-[0.6rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Starting Package
                </span>
                <span className="mt-1.5 font-numeric text-[1.8rem] leading-none font-semibold text-[#722F37] tabular-nums dark:text-[#EFC8CD]">
                  ${service.price.toLocaleString("en-US")}
                </span>
              </div>

              <div className="mt-8 border-t border-border/70 pt-7">
                <h2 className="font-display text-[1.35rem] font-semibold tracking-tight text-foreground">
                  About This Service
                </h2>
                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                  {service.description}
                </p>
              </div>

              <div className="mt-8 border-t border-border/70 pt-7">
                <h2 className="font-display text-[1.35rem] font-semibold tracking-tight text-foreground">
                  Vendor Information
                </h2>

                <div className="mt-4 flex items-start gap-4 rounded-xl border border-border/70 bg-background/60 p-4">
                  {service.vendorImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.vendorImage}
                      alt=""
                      className="size-12 shrink-0 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <span className="grid size-12 shrink-0 place-items-center rounded-full border border-border bg-muted text-xs font-semibold text-muted-foreground">
                      {initialsOf(service.vendorName)}
                    </span>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-foreground">
                      {service.vendorName}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {service.vendorEmail}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      Offers {service.category.toLowerCase()} services for
                      weddings around {service.location}.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <BookingForm
            serviceId={service.id}
            restriction={restriction}
            bookingsHref={
              session.user.role === "customer"
                ? "/dashboard/customer/bookings"
                : null
            }
          />
        </div>
      </div>
    </main>
  )
}
