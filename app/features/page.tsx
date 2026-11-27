import type { Metadata } from "next"
import FeaturesGrid from "@/components/landing/FeaturesGrid"

export const metadata: Metadata = {
  title: "Features",
}

export default function Page() {
  return (
    <main className="min-h-screen bg-white">
      <FeaturesGrid />
    </main>
  )
}
