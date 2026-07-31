"use client"

import { useToast } from "@/components/ui/use-toast"
import { ToastProvider, ToastViewport } from "@/components/ui/toast"

export function ToastProviderWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ToastViewport />
    </ToastProvider>
  )
}

export { useToast } from "@/components/ui/use-toast"