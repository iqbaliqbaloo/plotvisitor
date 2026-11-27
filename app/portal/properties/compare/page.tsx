import type { Metadata } from "next"
import CompareClient from "./CompareClient"

export const metadata: Metadata = {
  title: "Compare Properties | Plot Visitor",
}

export default function ComparePage() {
  return <CompareClient />
}
