import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Find Real Estate Agents & Property Dealers in Pakistan | Plot Visitor",
  description:
    "Connect with real estate agents and property dealers across Pakistan on Plot Visitor. Explore agent profiles, browse property listings and find the right professional.",
  alternates: {
    canonical: "https://plotvisitor.com/portal/dealers",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Find Real Estate Agents & Property Dealers in Pakistan | Plot Visitor",
    description:
      "Connect with real estate agents and property dealers across Pakistan on Plot Visitor. Explore agent profiles, browse property listings and find the right professional.",
    url: "https://plotvisitor.com/portal/dealers",
    siteName: "Plot Visitor",
    type: "website",
  },

  keywords: [
    "Real estate agents in Pakistan",
    "Property dealers in Pakistan",
    "Real estate dealers in Lahore",
    "Property agents in Lahore",
    "Real estate agents in Karachi",
    "Property dealers in Islamabad",
    "Property consultants Pakistan",
    "Find property agents Pakistan"
],

  twitter: {
    card: "summary_large_image",
    title: "Find Real Estate Agents & Property Dealers in Pakistan | Plot Visitor",
    description: "Connect with real estate agents and property dealers across Pakistan on Plot Visitor. Explore agent profiles, browse property listings and find the right professional.",
  },
}

export default function DealersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
