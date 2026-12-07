import { Banner } from "@/components/home/banner"
import { ServiceGrid } from "@/components/services/service-grid"
import { apiUrl } from "@/lib/config/api"
import type { Service } from "@/lib/types/service"

async function getFeaturedServices(): Promise<Service[]> {
  try {
    const response = await fetch(apiUrl("/api/services"), {
      cache: "no-store",
    })

    if (!response.ok) {
      return []
    }

    const payload = (await response.json()) as { services?: Service[] }
    return (payload.services ?? []).slice(0, 3)
  } catch {
    return []
  }
}

export default async function Page() {
  const featuredServices = await getFeaturedServices()

  return (
    <main className="relative">
      <Banner />

      {featuredServices.length > 0 ? (
        <section className="bg-background">
          <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 lg:px-10">
            <header className="mx-auto max-w-2xl text-center lg:text-left">
              <p className="text-[0.62rem] font-semibold tracking-[0.28em] text-gold-strong uppercase">
                Featured Services
              </p>
              <h2 className="mt-4 font-display text-[2.4rem] leading-[1.05] font-medium tracking-tight text-foreground sm:text-[3rem]">
                Handpicked for your{" "}
                <span className="text-gold-strong italic">big day</span>
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                A few admin-approved favourites our couples love this season.
              </p>
            </header>

            <div className="mt-12">
              <ServiceGrid services={featuredServices} />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  )
}
