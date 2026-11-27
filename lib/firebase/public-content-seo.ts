import "server-only"

import { cache } from "react"
import { unstable_cache } from "next/cache"
import { getApps, initializeApp } from "firebase/app"
import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  getFirestore,
} from "firebase/firestore/lite"

export type ArticleKind = "blog" | "news"

export interface PublicArticleSeo {
  title: string
  excerpt: string
  slug: string
  date: string
  imageUrl?: string
  category: string
}

const collections = {
  blog: ["blogs"],
  news: ["news"],
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function plain(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
}

function slugify(value: string, fallback: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || fallback
  )
}

function isPublished(data: Record<string, unknown>) {
  if (
    data.isPublished === false ||
    data.published === false ||
    data.isActive === false
  ) {
    return false
  }

  const status = clean(data.status).toLowerCase()

  return ![
    "draft",
    "inactive",
    "unpublished",
    "deleted",
  ].includes(status)
}

function articleHtml(data: Record<string, unknown>) {
  return clean(
    data.englishHtml ??
      data.englishContent ??
      data.content ??
      data.body ??
      data.description
  )
}

function dateString(value: unknown): string {
  try {
    let date: Date | null = null

    if (
      value &&
      typeof value === "object" &&
      "toDate" in value &&
      typeof value.toDate === "function"
    ) {
      date = value.toDate() as Date
    } else if (
      typeof value === "string" ||
      typeof value === "number"
    ) {
      date = new Date(value)
    } else if (value instanceof Date) {
      date = value
    }

    return date && !Number.isNaN(date.getTime())
      ? date.toISOString().slice(0, 10)
      : ""
  } catch {
    return ""
  }
}

function mapSeo(
  id: string,
  data: Record<string, unknown>,
  kind: ArticleKind
): PublicArticleSeo | null {
  if (!isPublished(data)) return null

  const html = articleHtml(data)

  const headingMatch = html.match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i)

  const title =
    clean(data.title) ||
    (headingMatch ? plain(headingMatch[1]) : "") ||
    (kind === "blog" ? "Blog" : "News")

  const slug = clean(data.slug) || slugify(title, id)

  const paragraphMatch = html.match(
    /<p[^>]*>([\s\S]*?)<\/p>/i
  )

  const rawExcerpt =
    clean(data.excerpt ?? data.summary ?? data.shortDescription) ||
    (paragraphMatch ? plain(paragraphMatch[1]) : "") ||
    plain(html)

  const excerpt =
    rawExcerpt.length > 170
      ? `${rawExcerpt.slice(0, 167)}...`
      : rawExcerpt

  const imageUrl = clean(
    data.coverImage ??
      data.imageUrl ??
      data.imageURL ??
      data.image ??
      data.thumbnail ??
      data.thumbnailUrl
  )

  return {
    title,
    slug,
    excerpt,
    date: dateString(
      data.publishedAt ??
        data.publishDate ??
        data.createdAt ??
        data.updatedAt
    ),
    category:
      clean(kind === "blog" ? data.category : data.city) ||
      (kind === "blog" ? "Property Insights" : "Pakistan"),
    ...(imageUrl ? { imageUrl } : {}),
  }
}

function getDb() {
  const name = "pv-public-content-seo"
  const existing = getApps().find(app => app.name === name)

  const app = existing ?? initializeApp(
    {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    },
    name
  )

  return getFirestore(app)
}


interface IndexedArticle extends PublicArticleSeo {
  id: string
}

// PV_ARTICLE_SERVER_LOOKUP_V2

// PV_ARTICLE_SEO_CACHE_V3
const loadArticleIndex = unstable_cache(
  async (kind: ArticleKind): Promise<IndexedArticle[]> => {
    const unique = new Map<string, IndexedArticle>()
    const db = getDb()

    const results = await Promise.allSettled(
      collections[kind].map(name =>
        getDocs(collection(db, name))
      )
    )

    if (results.every(result => result.status === "rejected")) {
      throw new Error("All article SEO collection reads failed.")
    }

    for (const result of results) {
      if (result.status !== "fulfilled") continue

      for (const document of result.value.docs) {
        if (unique.has(document.id)) continue

        const item = mapSeo(
          document.id,
          document.data(),
          kind
        )

        if (item) {
          unique.set(document.id, {
            ...item,
            id: document.id,
          })
        }
      }
    }

    return Array.from(unique.values())
  },
  ["pv-public-article-seo-index-v3"],
  { revalidate: 60 }
)

const getArticleIndex = cache(loadArticleIndex)
const loadPublicArticleSeo = cache(
  async (
    kind: ArticleKind,
    requestedSlug: string
  ): Promise<PublicArticleSeo | null> => {
    const slug = requestedSlug.trim()

    if (!slug || slug.includes("/")) return null

    const db = getDb()

    // PV_ARTICLE_TIMING_V1
  const pvDirectStart = Date.now()
  const results = await Promise.allSettled(
      collections[kind].map(async name => {
        const lookups = await Promise.allSettled([
          getDoc(doc(db, name, slug)),
          getDocs(query(
            collection(db, name),
            where("slug", "==", slug)
          ))
        ])

        const byId = lookups[0]

        if (
          byId.status === "fulfilled" &&
          byId.value.exists()
        ) {
          const article = mapSeo(
            byId.value.id,
            byId.value.data(),
            kind
          )

          if (article) return article
        }

        const matches = lookups[1]

        if (matches.status === "fulfilled") {
          for (const found of matches.value.docs) {
            const article = mapSeo(
              found.id,
              found.data(),
              kind
            )

            if (article && article.slug === slug) {
              return article
            }
          }
        }

        return null
      })
    )

    console.log("[PV-TIMING] METADATA DIRECT", kind, slug, Date.now() - pvDirectStart, "ms")
  for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        return result.value
      }
    }

    // Keep legacy generated-slug URLs working.
    const pvIndexStart = Date.now()
  const articles = await getArticleIndex(kind)
  console.log("[PV-TIMING] METADATA INDEX", kind, slug, Date.now() - pvIndexStart, "ms")

    return articles.find(article =>
      article.slug === slug || article.id === slug
    ) ?? null
  }
)
/**
 * Returns canonical URLs for published articles.
 * Reuses the shared article index cache.
 * Not called by the sitemap until explicitly connected.
 */
export async function getPublicArticleSitemapUrls(
  kind: ArticleKind
): Promise<string[]> {
  const articles = await getArticleIndex(kind)
  const section = kind === "blog" ? "blogs" : "news"
  const urls = new Set<string>()

  for (const article of articles) {
    const slug = article.slug.trim()

    if (
      !slug ||
      slug === "." ||
      slug === ".." ||
      /[/?#\\]/.test(slug)
    ) {
      continue
    }

    urls.add(
      `https://plotvisitor.com/content/${section}/${encodeURIComponent(slug)}`
    )
  }

  return [...urls].sort()
}


// PV_ARTICLE_RESPONSE_CACHE_V1

export const getPublicArticleSeo = cache(
  unstable_cache(
    loadPublicArticleSeo,
    ["pv-public-article-metadata-v1"],
    { revalidate: 60 }
  )
)