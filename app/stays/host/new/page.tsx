import type { Metadata } from "next"
import NewStayClient from "./NewStayClient"

export const metadata: Metadata = { title: "List a Stay | PLOT VISITOR Stays", robots: { index: false, follow: false } }
export default function NewStayPage() { return <NewStayClient /> }
