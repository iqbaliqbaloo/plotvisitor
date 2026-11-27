import type { Metadata } from "next"

const seoTitle = "Find Residential & Commercial Plots in Pakistan"
const seoDescription = "Find plots for sale across Pakistan. Explore approved plot listings, browse cities and filter available real estate opportunities."
const seoUrl = "https://plotvisitor.com/tools/plot-finder"

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  keywords: [
    "Plots for sale in Pakistan",
    "Residential plots Pakistan",
    "Commercial plots Pakistan",
    "Plots in Lahore",
    "Plots in Islamabad",
    "Find property plots",
  ],
  alternates: {
    canonical: seoUrl,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: seoUrl,
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
  },
}
import LiveMarketExplorer from "@/components/landing/LiveMarketExplorer"
export default function PlotFinderPage() { return <LiveMarketExplorer mode="plots" /> }

