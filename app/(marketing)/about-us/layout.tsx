import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "About Plot Visitor | Your Real Estate Partner in Pakistan",
  description:
    "Discover Plot Visitor, a modern real estate platform connecting buyers, sellers and property professionals across Pakistan. Explore properties and projects with ease.",
  alternates: {
    canonical: "https://plotvisitor.com/about-us",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "About Plot Visitor | Your Real Estate Partner in Pakistan",
    description:
      "Discover Plot Visitor, a modern real estate platform connecting buyers, sellers and property professionals across Pakistan. Explore properties and projects with ease.",
    url: "https://plotvisitor.com/about-us",
    siteName: "Plot Visitor",
    type: "website",
  },

  keywords: [
    "Plot Visitor",
    "Plot Visitor Pakistan",
    "Pakistan real estate platform",
    "Online property marketplace Pakistan",
    "Buy property in Pakistan",
    "Sell property in Pakistan",
    "Real estate website Pakistan"
],

  twitter: {
    card: "summary_large_image",
    title: "About Plot Visitor | Your Real Estate Partner in Pakistan",
    description: "Discover Plot Visitor, a modern real estate platform connecting buyers, sellers and property professionals across Pakistan. Explore properties and projects with ease.",
  },
}

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
