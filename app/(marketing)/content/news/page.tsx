import { getInitialArticleScrollPage } from "@/lib/firebase/article-list-server"
import type { Metadata } from "next"

import NewsListClient from "./NewsListClient"

const title =
  "Pakistan Real Estate News, Property Market & Development Updates"

const description =
  "Explore real estate news, property market developments, housing updates and infrastructure news across Pakistan."

const canonical = "https://plotvisitor.com/content/news"

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Pakistan real estate news",
    "Property news Pakistan",
    "Pakistan property market updates",
    "Real estate news Lahore",
    "Karachi real estate news",
    "Islamabad property news",
    "Housing development Pakistan",
    "Property market trends Pakistan",
  ],
  alternates: { canonical },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: canonical,
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
}

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const params = await searchParams

  const requested = Array.isArray(params.page)
    ? params.page[0]
    : params.page

  try {
    const initial = await getInitialArticleScrollPage(
      "news",
      requested
    )

    return (
      <NewsListClient
        key={String(requested ?? 1)}
        initial={initial}
      />
    )

  } catch (error) {
    console.error("Article list loading failed:", error)

    return (
      <NewsListClient
        initial={{
          items: [],
          cursor: null,
          hasMore: false
        }}
        error="Unable to load articles. Please try again."
      />
    )
  }
}