"use client"

import { RotateCcw } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

const RefreshButton = ({ className }: { className?: string }) => {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className={cn(buttonVariants(), "gap-2", className)}
    >
      <RotateCcw className="size-4" />
      Refresh
    </button>
  )
}

export default RefreshButton
