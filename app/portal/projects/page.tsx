import type { Metadata } from "next"

import ProjectsClient from "./ProjectsClient"

export const metadata: Metadata = {
  title: "Real Estate Projects In Pakistan - Plot Visitor",

  description:
    "Explore real estate projects in Pakistan with Plot Visitor. Discover residential and commercial developments, including projects in Lahore, and compare options.",

  keywords: [
    "Real estate projects in Pakistan",
    "New housing projects in Pakistan",
    "Residential projects in Pakistan",
    "Commercial projects in Pakistan",
    "Real estate projects in Lahore",
    "Housing projects in Lahore",
    "New projects in Lahore",
  ],

  alternates: {
    canonical: "https://plotvisitor.com/portal/projects",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    url: "https://plotvisitor.com/portal/projects",
    siteName: "Plot Visitor",
    title: "Real Estate Projects In Pakistan - Plot Visitor",
    description:
      "Explore real estate projects in Pakistan with Plot Visitor. Discover residential and commercial developments, including projects in Lahore, and compare options.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Real Estate Projects In Pakistan - Plot Visitor",
    description:
      "Explore real estate projects in Pakistan with Plot Visitor. Discover residential and commercial developments, including projects in Lahore, and compare options.",
  },
}

export default function ProjectsPage() {
  return <ProjectsClient />
}
