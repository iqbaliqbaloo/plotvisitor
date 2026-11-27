"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ServerCrash } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import ErrorShell from "@/components/errors/ErrorShell"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <ErrorShell
      icon={ServerCrash}
      code="500"
      title="Something Went Wrong"
      description="An unexpected error occurred while loading this page. Please try again, and if the problem persists, contact our support team."
    >
      <button
        type="button"
        onClick={() => reset()}
        className={cn(buttonVariants())}
      >
        Try Again
      </button>
      <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
        Back to Home
      </Link>
    </ErrorShell>
  )
}
