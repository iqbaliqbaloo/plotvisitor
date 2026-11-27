import type { Metadata } from "next"

import FeaturedPropertiesClient from "./FeaturedPropertiesClient"

export const metadata: Metadata = {
  title: "Featured Properties | PlotVisitor Portal",
}

export default function FeaturedPropertiesPage() {
  return <FeaturedPropertiesClient />
}