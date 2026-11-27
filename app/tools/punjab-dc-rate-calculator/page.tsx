import type { Metadata } from "next"
import DCRateCalculator from "./DCRateCalculator"

export const metadata: Metadata = {
  title: "Punjab DC Rate Calculator | Plot Visitor",
  description:
    "Calculate an indicative Punjab DC land valuation using a government-verified rate and matching land area.",
}

export default function Page() {
  return <DCRateCalculator />
}