import type { Metadata } from "next"
import HomeFAQ from "@/components/landing/HomeFAQ"

export const metadata: Metadata = {
  keywords: [
    "Plot Visitor FAQ",
    "Plot Visitor help",
    "Property listing questions",
    "Real estate website help Pakistan",
    "Property buying and selling questions",
  ],
  alternates: {
    canonical: "https://plotvisitor.com/faq",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "FAQs | Plot Visitor",
    description: "Frequently asked questions about Plot Visitor.",
    url: "https://plotvisitor.com/faq",
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQs | Plot Visitor",
    description: "Frequently asked questions about Plot Visitor.",
  },
  title: "FAQs | Plot Visitor",
  description: "Frequently asked questions about Plot Visitor.",
}

export default function FAQPage() {
  return <HomeFAQ />
}


