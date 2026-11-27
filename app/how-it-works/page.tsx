import type { Metadata } from "next"
import HowItWorks from "@/components/landing/HowItWorks"

export const metadata: Metadata = {
  title: "How It Works",
}

export default function Page() {
  return (
    <main className="min-h-screen bg-white">
      <HowItWorks />
    </main>
  )
}
