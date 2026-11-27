import type { Metadata } from "next"

const seoTitle = "Explore Houses, Plots & Apartments in Pakistan"
const seoDescription = "Explore approved houses, plots, apartments and commercial properties across Pakistan. Browse cities and filter properties to buy or rent."
const seoUrl = "https://plotvisitor.com/tools/property-explorer"

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  keywords: [
    "Property explorer Pakistan",
    "Houses for sale Pakistan",
    "Apartments for rent Pakistan",
    "Plots for sale Pakistan",
    "Commercial property Pakistan",
    "Explore real estate Pakistan",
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
export default function PropertyExplorerPage() { return <LiveMarketExplorer mode="overview" /> }

