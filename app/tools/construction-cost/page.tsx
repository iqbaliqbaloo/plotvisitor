import type { Metadata } from "next"
import ConstructionCostCalculator from "@/components/tools/ConstructionCostCalculator"

export const metadata: Metadata = {
  keywords: [
    "Construction cost calculator Pakistan",
    "Construction cost Lahore",
    "House construction estimate Pakistan",
    "Building cost calculator",
    "Construction BOQ Lahore",
  ],
  alternates: {
    canonical: "https://plotvisitor.com/tools/construction-cost",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Construction Cost Calculator | Plot Visitor",
    description: "Estimate Lahore construction costs with Quick Estimate and Detailed BOQ.",
    url: "https://plotvisitor.com/tools/construction-cost",
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Construction Cost Calculator | Plot Visitor",
    description: "Estimate Lahore construction costs with Quick Estimate and Detailed BOQ.",
  },
  title: "Construction Cost Calculator | Plot Visitor",
  description: "Estimate Lahore construction costs with Quick Estimate and Detailed BOQ.",
}

export default function ConstructionCostPage() {
  return <ConstructionCostCalculator />
}


