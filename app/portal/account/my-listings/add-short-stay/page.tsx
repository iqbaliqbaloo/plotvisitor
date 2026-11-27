import type { Metadata } from "next"
import SmartStayPage from "@/app/stays/host/new/smart/page"

export const metadata: Metadata = {
  title: "Add Short Stay | PlotVisitor",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AddShortStayPortalPage() {
  return <SmartStayPage />
}