import type { Metadata } from "next"
import Link from "next/link"
import { SearchX } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import ErrorShell from "@/components/errors/ErrorShell"

export const metadata: Metadata = {
  title: "Page Not Found | PlotVisitor",
}

export default function NotFound() {
  return (
    <ErrorShell
      icon={SearchX}
      code="404"
      title="Page Not Found"
      description="Sorry, we couldn't find the page you were looking for. It may have been moved, renamed, or no longer exists."
    >
      <Link href="/" className={cn(buttonVariants())}>
        Back to Home
      </Link>
      <Link
        href="/contact-us"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Contact Us
      </Link>
    </ErrorShell>
  )
}
