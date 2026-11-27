import type { Metadata } from "next"

import { getPublicArticleSeo } from "@/lib/firebase/public-content-seo"
import NewsDetailClient from "./NewsDetailClient"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params
  const article = await getPublicArticleSeo("news", slug)

  if (!article) {
    return {
      title: "News Article Not Available",
      robots: { index: false, follow: false },
      alternates: { canonical: null },
    }
  }

  const canonical =
    `https://plotvisitor.com/content/news/${encodeURIComponent(article.slug)}`

  const title = article.title
  const description = article.excerpt ||
    `Read ${article.title} on Plot Visitor.`

  const images = article.imageUrl &&
    /^https?:\/\//i.test(article.imageUrl)
      ? [article.imageUrl]
      : undefined

  return {
    title,
    description,
    keywords: [
      title,
      article.category,
      "Pakistan news",
      "Pakistan real estate news",
      "Property market Pakistan",
      "Development news Pakistan",
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: "Plot Visitor",
      ...(article.date ? { publishedTime: article.date } : {}),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images ? { images } : {}),
    },
  }
}

export default async function NewsDetailPage({
  params,
}: Props) {
  const { slug } = await params

  return <NewsDetailClient slug={slug} />
}
