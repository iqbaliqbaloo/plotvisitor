import type { Metadata } from "next"
import { Construction } from "lucide-react"

import ErrorShell from "@/components/errors/ErrorShell"
import RefreshButton from "@/components/errors/RefreshButton"

export const metadata: Metadata = {
  title: "Under Maintenance | PlotVisitor",
}

export default function MaintenancePage() {
  return (
    <ErrorShell
      icon={Construction}
      title="Under Maintenance"
      description="We're currently performing scheduled maintenance to improve your experience. We'll be back online shortly — thanks for your patience."
    >
      <RefreshButton />
    </ErrorShell>
  )
}
