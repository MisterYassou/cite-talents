"use client"

import * as React from "react"
import { toast as sonnerToast } from "sonner"

type ToastProps = {
  title?: string
  description?: string
  variant?: "default" | "destructive"
}

export function useToast() {
  const toast = React.useCallback(
    ({ title, description, variant }: ToastProps) => {
      sonnerToast[variant === "destructive" ? "error" : "message"](
        title ?? "",
        {
          description,
        }
      )
    },
    []
  )

  return { toast }
}
