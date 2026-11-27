import type { Metadata } from "next"

import PropertiesOverviewClient from "./PropertiesOverviewClient"

export const metadata: Metadata = {
  title: "Properties For Sale And Rent In Pakistan - Plot Visitor",

  description:
    "Explore properties for sale and rent in Pakistan on Plot Visitor. Find houses, plots, apartments and commercial listings across Pakistan, including Lahore.",

  keywords: [
    "Properties for sale and rent in Pakistan",
    "Properties for sale in Pakistan",
    "Properties for rent in Pakistan",
    "Houses for sale in Pakistan",
    "Plots for sale in Pakistan",
    "Apartments for rent in Pakistan",
    "Commercial property in Pakistan",
    "Property for sale in Lahore",
    "Houses for rent in Lahore",
  ],

  alternates: {
    canonical: "https://plotvisitor.com/portal/properties",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    url: "https://plotvisitor.com/portal/properties",
    siteName: "Plot Visitor",
    title: "Properties For Sale And Rent In Pakistan - Plot Visitor",
    description:
      "Explore properties for sale and rent in Pakistan on Plot Visitor. Find houses, plots, apartments and commercial listings across Pakistan, including Lahore.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Properties For Sale And Rent In Pakistan - Plot Visitor",
    description:
      "Explore properties for sale and rent in Pakistan on Plot Visitor. Find houses, plots, apartments and commercial listings across Pakistan, including Lahore.",
  },
}

export default function PropertiesPage() {
  return <PropertiesOverviewClient />
}

