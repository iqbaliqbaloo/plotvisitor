import type { Metadata } from "next"
import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import ErrorShell from "@/components/errors/ErrorShell"

export const metadata: Metadata = {
  title: "Access Forbidden | PlotVisitor",
}

export default function ForbiddenPage() {
  return (
    <ErrorShell
      icon={ShieldAlert}
      code="403"
      title="Access Forbidden"
      description="You don't have permission to view this page. If you think this is a mistake, please contact our support team."
    >
      <Link href="/" className={cn(buttonVariants())}>
        Back to Home
      </Link>
      <Link
        href="/contact-us"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Contact Support
      </Link>
    </ErrorShell>
  )
}
