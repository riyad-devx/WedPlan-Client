import type { BookingStatus } from "@/lib/types/booking"
import { cn } from "@/lib/utils"

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

export const BOOKING_STATUS_HELP: Record<BookingStatus, string> = {
  pending:
    "Your request has been sent to the vendor. They have not responded yet.",
  accepted:
    "The vendor accepted your request. They will contact you with the next steps.",
  rejected:
    "The vendor could not accept this request. You are welcome to request another service.",
  cancelled: "You withdrew this request, so it can no longer be changed.",
}

/** Vendor-facing explanation of each status, shown in request details. */
export const VENDOR_BOOKING_STATUS_HELP: Record<BookingStatus, string> = {
  pending:
    "This couple is waiting for your decision. Accept or reject the request to continue.",
  accepted:
    "You accepted this request. The couple can now see your contact details.",
  rejected:
    "You rejected this request. No further action is needed, and it stays on record.",
  cancelled:
    "The couple withdrew this request, so it can no longer be processed.",
}

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "border-gold/50 bg-gold/10 text-gold-strong",
  accepted:
    "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  rejected: "border-destructive/35 bg-destructive/10 text-destructive",
  cancelled:
    "border-[#722F37]/30 bg-[#722F37]/10 text-[#722F37] dark:border-[#e3b3ba]/35 dark:bg-[#722F37]/25 dark:text-[#eec8cd]",
}

export function BookingStatusBadge({
  status,
  className,
}: {
  status: BookingStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.58rem] font-semibold tracking-[0.14em] uppercase",
        STATUS_STYLES[status],
        className
      )}
    >
      {BOOKING_STATUS_LABELS[status]}
    </span>
  )
}
