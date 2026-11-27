import type { Metadata } from "next"

import LatestPropertiesClient from "./LatestPropertiesClient"

export const metadata: Metadata = {
  title: "Latest Properties | PlotVisitor Portal",
}

export default function LatestPropertiesPage() {
  return <LatestPropertiesClient />
}