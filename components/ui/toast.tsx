"use client"

import * as React from "react"
import { AlertCircle, Check, Info, X } from "lucide-react"

import { cn } from "@/lib/utils"

type ToastVariant = "success" | "error" | "info"

type ToastInput = {
  title: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

type ToastItem = ToastInput & {
  id: number
  variant: ToastVariant
}

type ToastContextValue = {
  toast: (input: ToastInput) => void
  dismiss: (id: number) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function useToast() {
  const context = React.useContext(ToastContext)

  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider")
  }

  return context
}

const variantStyles: Record<
  ToastVariant,
  { icon: React.ReactNode; iconClassName: string; accentClassName: string }
> = {
  success: {
    icon: <Check className="size-4" />,
    iconClassName: "bg-gold/15 text-gold-strong",
    accentClassName: "bg-gold",
  },
  error: {
    icon: <AlertCircle className="size-4" />,
    iconClassName: "bg-destructive/10 text-destructive",
    accentClassName: "bg-destructive",
  },
  info: {
    icon: <Info className="size-4" />,
    iconClassName: "bg-muted text-muted-foreground",
    accentClassName: "bg-muted-foreground/60",
  },
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const timers = React.useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = React.useCallback((id: number) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }

    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = React.useCallback(
    (input: ToastInput) => {
      const id = Date.now() + Math.random()
      const item: ToastItem = {
        ...input,
        id,
        variant: input.variant ?? "info",
      }

      setToasts((current) => [...current.slice(-2), item])

      const timer = setTimeout(() => dismiss(id), input.duration ?? 5000)
      timers.current.set(id, timer)
    },
    [dismiss]
  )

  React.useEffect(() => {
    const activeTimers = timers.current

    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer))
      activeTimers.clear()
    }
  }, [])

  const value = React.useMemo(() => ({ toast, dismiss }), [dismiss, toast])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="pointer-events-none fixed top-24 right-3 z-[100] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-3 sm:top-28 sm:right-5"
      >
        {toasts.map((item) => {
          const styles = variantStyles[item.variant]

          return (
            <div
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
              className="pointer-events-auto relative overflow-hidden rounded-2xl border border-border/80 bg-card/95 p-4 shadow-[0_24px_60px_-28px_rgba(42,38,34,0.55)] backdrop-blur-xl dark:shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-y-0 left-0 w-1",
                  styles.accentClassName
                )}
              />

              <div className="flex items-start gap-3 pl-1.5">
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
                    styles.iconClassName
                  )}
                >
                  {styles.icon}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-foreground">
                    {item.title}
                  </p>
                  {item.description ? (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(item.id)}
                  className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
