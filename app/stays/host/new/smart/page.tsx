import type { Metadata } from "next"
import SmartStayDraftGate from "./SmartStayDraftGate"

export const metadata: Metadata = {
  title: "Smart Stay Listing | Plot Visitor",
  robots: { index: false, follow: false },
}

export default function SmartStayPage() {
  return <SmartStayDraftGate />
}
