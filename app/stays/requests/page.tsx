import type { Metadata } from "next"
import GuestRequestsClient from "./GuestRequestsClient"
export const metadata: Metadata = { title: "My Stay Requests | PLOT VISITOR Stays", robots: { index: false, follow: false } }
export default function RequestsPage() { return <GuestRequestsClient /> }
