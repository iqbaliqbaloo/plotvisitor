import type { Metadata } from "next"
import TrendsClient from "./TrendsClient"
export const metadata: Metadata = { title: "Property Trends in Pakistan | PlotVisitor", description: "Explore approved property listing activity, asking prices, city insights and area comparisons in Pakistan." }
export default function Page() { return <TrendsClient view="dashboard"/> }
