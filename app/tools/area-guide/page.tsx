import type { Metadata } from "next"

const seoTitle = "Explore Properties by City in Pakistan"
const seoDescription = "Explore approved property listings across cities in Pakistan. Discover houses, plots, apartments and commercial properties by location."
const seoUrl = "https://plotvisitor.com/tools/area-guide"

export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  keywords: [
    "Properties by city Pakistan",
    "Explore property in Lahore",
    "Property in Karachi",
    "Property in Islamabad",
    "Pakistan property area guide",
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
export default function AreaGuidePage() { return <LiveMarketExplorer mode="cities" /> }

