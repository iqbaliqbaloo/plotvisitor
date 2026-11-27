import type { Metadata } from "next"
import StaysSearchClient from "./StaysSearchClient"

export const metadata: Metadata = {
  title: "PLOT VISITOR Stays — Lahore Accommodations",
  description: "Explore PLOT VISITOR Stays in Lahore. Early pilot: accommodation inquiries only; no online booking or payment.",
  robots: { index: false, follow: false },
}

export default function StaysPage() {
  return <StaysSearchClient />
}
