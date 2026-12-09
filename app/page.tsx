import { Banner } from "@/components/home/banner"
import { CustomerTestimonials } from "@/components/home/CustomerTestimonials"
import { FeaturedWeddingServices } from "@/components/home/FeaturedWeddingServices"
import { WeddingServiceCategories } from "@/components/home/WeddingServiceCategories"
import { WhyChooseWedPlan } from "@/components/home/WhyChooseWedPlan"

export default function Page() {
  return (
    <main className="relative">
      <Banner />

      <FeaturedWeddingServices />

      <WeddingServiceCategories />

      <WhyChooseWedPlan />

      <CustomerTestimonials />
    </main>
  )
}
