import type { Metadata } from "next"

import ListingMethodExperience from "./ListingMethodExperience"

export const metadata: Metadata = {
  title: "Add Property | PlotVisitor",
  description:
    "Create and submit a new property listing.",
}

export default function AddPropertyPage() {
  return <ListingMethodExperience />
}
