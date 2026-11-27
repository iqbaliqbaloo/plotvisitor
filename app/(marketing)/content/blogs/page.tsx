import { getInitialArticleScrollPage } from "@/lib/firebase/article-list-server"
import type { Metadata } from "next"

import BlogsListClient from "./BlogsListClient"

const title =
  "Pakistan Real Estate Blogs, Property Tips & Investment Guides"

const description =
  "Read property buying guides, selling tips, real estate market insights and investment advice for Pakistan."

const canonical = "https://plotvisitor.com/content/blogs"

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "Pakistan real estate blogs",
    "Property buying guide Pakistan",
    "Property selling tips Pakistan",
    "Real estate investment Pakistan",
    "Pakistan property market",
    "Property investment guides",
    "Plot Visitor blogs",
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

export default async function BlogsPage({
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
      "blog",
      requested
    )

    return (
      <BlogsListClient
        key={String(requested ?? 1)}
        initial={initial}
      />
    )

  } catch (error) {
    console.error("Article list loading failed:", error)

    return (
      <BlogsListClient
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