"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { hasPriorInAppNavigation } from "@/lib/navigation-history"

interface BackButtonProps {
  fallbackHref: string
  label?: string
  className?: string
}

const BackButton = ({ fallbackHref, label, className }: BackButtonProps) => {
  const router = useRouter()

  const handleClick = () => {
    if (hasPriorInAppNavigation()) {
      router.back()
    } else {
      router.push(fallbackHref)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary cursor-pointer",
        className
      )}
    >
      <ArrowLeft className={label ? "size-4" : "size-5"} />
      {label}
    </button>
  )
}

export default BackButton
