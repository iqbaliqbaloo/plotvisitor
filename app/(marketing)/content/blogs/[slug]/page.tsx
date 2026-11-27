import type { Metadata } from "next"

import { getPublicArticleSeo } from "@/lib/firebase/public-content-seo"
import BlogDetailClient from "./BlogDetailClient"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPublicArticleSeo("blog", slug)

  if (!post) {
    return {
      title: "Blog Article Not Available",
      robots: { index: false, follow: false },
      alternates: { canonical: null },
    }
  }

  const canonical =
    `https://plotvisitor.com/content/blogs/${encodeURIComponent(post.slug)}`

  const title = post.title
  const description = post.excerpt ||
    `Read ${post.title} on Plot Visitor.`

  const images = post.imageUrl &&
    /^https?:\/\//i.test(post.imageUrl)
      ? [post.imageUrl]
      : undefined

  return {
    title,
    description,
    keywords: [
      title,
      post.category,
      "Pakistan real estate",
      "Property investment Pakistan",
      "Property guides Pakistan",
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: "Plot Visitor",
      ...(post.date ? { publishedTime: post.date } : {}),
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

export default async function BlogDetailPage({
  params,
}: Props) {
  const { slug } = await params

  return <BlogDetailClient slug={slug} />
}
