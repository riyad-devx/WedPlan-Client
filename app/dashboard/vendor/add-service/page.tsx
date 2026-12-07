import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth, db } from "@/lib/auth"
import { normalizeVendorPlan } from "@/lib/plans"
import { APP_HOME, isAppRole } from "@/lib/roles"
import { ACTIVE_SERVICE_STATUSES, type ServiceDocument } from "@/lib/services"

import { AddServiceForm } from "./add-service-form"
import { SubmittedServices, type SubmittedService } from "./submitted-services"

export default async function AddServicePage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in")
  }

  const role = session.user.role

  if (!isAppRole(role)) {
    redirect("/sign-in")
  }

  if (role !== "vendor") {
    redirect(APP_HOME[role])
  }

  const plan = normalizeVendorPlan(session.user.plan)
  const servicesCollection = db.collection<ServiceDocument>("services")

  const [documents, activeCount] = await Promise.all([
    servicesCollection
      .find({ vendorId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray(),
    servicesCollection.countDocuments({
      vendorId: session.user.id,
      status: { $in: ACTIVE_SERVICE_STATUSES },
    }),
  ])

  const submitted: SubmittedService[] = documents.map((service) => ({
    id: service._id.toString(),
    name: service.title,
    category: service.category,
    price: service.price,
    location: service.location,
    coverImage: service.coverImage || service.images[0] || null,
    status: service.status,
    createdAt: service.createdAt,
  }))

  return (
    <div className="mx-auto w-full max-w-[900px] space-y-6">
      <header>
        <p className="text-[0.62rem] font-semibold tracking-[0.24em] text-gold-strong uppercase">
          Vendor Portal
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-[2.1rem]">
          Add New Wedding Service
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Publish a new wedding package. Submissions start as Pending until
          reviewed by an administrator.
        </p>
      </header>

      <AddServiceForm plan={plan} activeCount={activeCount} />
      <SubmittedServices services={submitted} />
    </div>
  )
}
