import type { Metadata } from "next"
import Link from "next/link"
import { WifiOff } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import ErrorShell from "@/components/errors/ErrorShell"
import RefreshButton from "@/components/errors/RefreshButton"

export const metadata: Metadata = {
  title: "You're Offline | PlotVisitor",
}

export default function OfflinePage() {
  return (
    <ErrorShell
      icon={WifiOff}
      title="You're Offline"
      description="It looks like you've lost your internet connection. Check your connection and try again."
    >
      <RefreshButton />
      <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
        Back to Home
      </Link>
    </ErrorShell>
  )
}
