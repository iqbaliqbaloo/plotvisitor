import type { Metadata } from "next"
import Link from "next/link"
import { ServerCrash } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import ErrorShell from "@/components/errors/ErrorShell"
import RefreshButton from "@/components/errors/RefreshButton"

export const metadata: Metadata = {
  title: "Server Error | PlotVisitor",
}

export default function ServerErrorPage() {
  return (
    <ErrorShell
      icon={ServerCrash}
      code="500"
      title="Something Went Wrong"
      description="An unexpected error occurred on our end. Please try again, and if the problem persists, contact our support team."
    >
      <RefreshButton />
      <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
        Back to Home
      </Link>
    </ErrorShell>
  )
}
