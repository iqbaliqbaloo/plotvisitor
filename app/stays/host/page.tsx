import type { Metadata } from "next"
import HostDashboardClient from "./HostDashboardClient"
export const metadata: Metadata = { title: "Host Dashboard | PLOT VISITOR Stays", robots: { index: false, follow: false } }
export default function HostPage() { return <HostDashboardClient /> }
