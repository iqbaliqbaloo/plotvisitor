import type { Metadata } from "next"
import StaysAdminClient from "./StaysAdminClient"
export const metadata: Metadata = { title: "Stays Review | PLOT VISITOR", robots: { index: false, follow: false } }
export default function AdminPage() { return <StaysAdminClient /> }
