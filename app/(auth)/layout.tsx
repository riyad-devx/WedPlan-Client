import { ToastProvider } from "@/components/ui/toast"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <ToastProvider>{children}</ToastProvider>
}
