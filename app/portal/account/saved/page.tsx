import type { Metadata } from "next"

import SavedPropertiesClient from "./SavedPropertiesClient"

export const metadata: Metadata = {
  title: "Saved Properties | PlotVisitor Portal",
}

export default function SavedPage() {
  return <SavedPropertiesClient />
}