import type { Metadata } from "next"
import HomeLoanCalculator from "@/components/tools/HomeLoanCalculator"

export const metadata: Metadata = {
  keywords: [
    "Home loan calculator Pakistan",
    "House financing calculator Pakistan",
    "Home loan installment calculator",
    "Mortgage calculator Pakistan",
    "Home financing affordability",
  ],
  alternates: {
    canonical: "https://plotvisitor.com/tools/home-loan",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Home Loan Calculator Pakistan | Plot Visitor",
    description: "Calculate home loan installments, down payments, affordability, interest costs and a detailed repayment schedule with Plot Visitor.",
    url: "https://plotvisitor.com/tools/home-loan",
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Home Loan Calculator Pakistan | Plot Visitor",
    description: "Calculate home loan installments, down payments, affordability, interest costs and a detailed repayment schedule with Plot Visitor.",
  },
  title: "Home Loan Calculator Pakistan | Plot Visitor",
  description:
    "Calculate home loan installments, down payments, affordability, interest costs and a detailed repayment schedule with Plot Visitor.",
}

export default function HomeLoanPage() {
  return <HomeLoanCalculator />
}


