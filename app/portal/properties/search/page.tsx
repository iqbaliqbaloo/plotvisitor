import type { Metadata } from "next"

import { Suspense } from "react"
import SearchClient from "./SearchClient"

export const metadata: Metadata = {
  title: "Search Properties | PlotVisitor Portal",
}

export default function PropertySearchPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading search...</p>}>
      <SearchClient />
    </Suspense>
  )
}

