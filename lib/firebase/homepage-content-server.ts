import "server-only"

import { unstable_cache } from "next/cache"
import { getApps, initializeApp } from "firebase/app"

import {
  collection,
  getDocs,
  getFirestore,
  query,
  orderBy,
  limit,
  type DocumentData,
} from "firebase/firestore/lite"

import type {
  LiveNewsArticle,
  LiveBlogPost,
} from "@/lib/firebase/content"

const NEWS_COLLECTIONS = [
  "news",
]

const BLOG_COLLECTIONS = [
  "blogs",
]

function readString(
  value: unknown,
  fallback = ""
) {
  return typeof value === "string"
    ? value.trim()
    : fallback
}

function decodeHtmlEntities(
  value: string
) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&rsquo;/gi, "’")
    .replace(/&lsquo;/gi, "‘")
    .replace(/&rdquo;/gi, "”")
    .replace(/&ldquo;/gi, "“")
}

function stripHtml(
  html: string
) {
  if (!html) {
    return ""
  }

  const withBreaks =
    html
      .replace(
        /<br\s*\/?>/gi,
        "\n"
      )
      .replace(
        /<\/p>/gi,
        "\n"
      )
      .replace(
        /<\/h[1-6]>/gi,
        "\n"
      )
      .replace(
        /<\/li>/gi,
        "\n"
      )

  const plain =
    withBreaks.replace(
      /<[^>]*>/g,
      ""
    )

  return decodeHtmlEntities(
    plain
  )
    .replace(/\r/g, "")
    .replace(
      /\n{3,}/g,
      "\n\n"
    )
    .replace(
      /[ \t]{2,}/g,
      " "
    )
    .trim()
}

function extractFirstHeading(
  html: string
) {
  if (!html) {
    return ""
  }

  const match =
    html.match(
      /<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i
    )

  if (!match?.[1]) {
    return ""
  }

  return stripHtml(
    match[1]
  )
}

function extractParagraphs(
  html: string
): string[] {
  if (!html) {
    return []
  }

  const matches =
    Array.from(
      html.matchAll(
        /<p[^>]*>([\s\S]*?)<\/p>/gi
      )
    )

  if (
    matches.length > 0
  ) {
    return matches
      .map(
        (
          match
        ) =>
          stripHtml(
            match[1] ?? ""
          )
      )
      .filter(Boolean)
  }

  const plain =
    stripHtml(html)

  if (!plain) {
    return []
  }

  return plain
    .split(/\n{2,}/)
    .map(
      (
        paragraph
      ) =>
        paragraph.trim()
    )
    .filter(Boolean)
}

function createSlug(
  value: string,
  fallback: string
) {
  const slug =
    value
      .trim()
      .toLowerCase()
      .replace(
        /[^a-z0-9]+/g,
        "-"
      )
      .replace(
        /^-+|-+$/g,
        ""
      )

  return (
    slug ||
    fallback
  )
}

function timestampToDate(
  value: unknown
): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (
      value as {
        toDate?: unknown
      }
    ).toDate === "function"
  ) {
    return (
      value as {
        toDate: () => Date
      }
    )
      .toDate()
      .toISOString()
      .slice(
        0,
        10
      )
  }

  if (
    value instanceof Date
  ) {
    return value
      .toISOString()
      .slice(
        0,
        10
      )
  }

  if (
    typeof value === "string" ||
    typeof value === "number"
  ) {
    const date =
      new Date(value)

    if (
      !Number.isNaN(
        date.getTime()
      )
    ) {
      return date
        .toISOString()
        .slice(
          0,
          10
        )
    }
  }

  return ""
}

function getEnglishHtml(
  data: DocumentData
) {
  return readString(
    data.englishHtml ??
      data.description ??
      data.content ??
      data.body
  )
}

function getTitle(
  data: DocumentData,
  fallback: string
) {
  const directTitle =
    readString(
      data.title
    )

  if (
    directTitle
  ) {
    return directTitle
  }

  const html =
    getEnglishHtml(
      data
    )

  const heading =
    extractFirstHeading(
      html
    )

  return (
    heading ||
    fallback
  )
}


function isPublished(
  data: DocumentData
) {
  if (
    data.isPublished === false ||
    data.published === false ||
    data.isActive === false
  ) {
    return false
  }

  const status =
    readString(
      data.status
    ).toLowerCase()

  return ![
    "draft",
    "inactive",
    "unpublished",
    "deleted",
  ].includes(
    status
  )
}

function getImageUrl(
  data: DocumentData
) {
  return readString(
    data.coverImage ??
      data.imageUrl ??
      data.imageURL ??
      data.image ??
      data.thumbnail ??
      data.thumbnailUrl
  )
}


function dateMillis(
  value: string
) {
  const parsed =
    new Date(value)

  return Number.isNaN(
    parsed.getTime()
  )
    ? 0
    : parsed.getTime()
}


function mapArticlePreview(
  id: string,
  data: DocumentData,
  kind: "news" | "blog"
) {
  const title = getTitle(
    data,
    kind === "news" ? "News" : "Blog"
  )

  return {
    id,
    title,
    slug: readString(data.slug) || createSlug(title, id),
    date: timestampToDate(
      data.publishedAt ??
      data.publishDate ??
      data.createdAt ??
      data.updatedAt
    ),
    imageUrl: getImageUrl(data),
    published: isPublished(data),
    readTime: "",
    excerpt: "",
    sections: [],
  }
}



// PV_SERVER_HOMEPAGE_CONTENT_V1

function getHomepageDb() {
  const name = "pv-homepage-public"

  const app = getApps().find(item => item.name === name)
    ?? initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }, name)

  return getFirestore(app)
}

async function loadPreviews<
  T extends {
    id: string
    date: string
    published: boolean
  }
>(
  names: string[],
  mapper: (id: string, data: DocumentData) => T
): Promise<T[]> {
  const db = getHomepageDb()

  const snapshots = await Promise.all(
    names.map(name =>
      getDocs(query(
        collection(db, name),
        orderBy("createdAt", "desc"),
        limit(20)
      ))
    )
  )

  const unique = new Map<string, T>()

  for (const snapshot of snapshots) {
    for (const document of snapshot.docs) {
      const item = mapper(document.id, document.data())

      if (item.published && !unique.has(item.id)) {
        unique.set(item.id, item)
      }
    }
  }

  const latest = [...unique.values()]
    .sort((a, b) => dateMillis(b.date) - dateMillis(a.date))
    .slice(0, 4)

  if (latest.length < 4) {
    throw new Error("Insufficient homepage previews.")
  }

  return latest
}

export const getHomepageServerNews = unstable_cache(
  async (): Promise<LiveNewsArticle[]> => {
    return loadPreviews(
      NEWS_COLLECTIONS,
      (id, data) => ({
        ...mapArticlePreview(id, data, "news"),
        city: readString(data.city, "Pakistan"),
      })
    )
  },
  ["pv-homepage-news-v1"],
  { revalidate: 60 }
)

export const getHomepageServerBlogs = unstable_cache(
  async (): Promise<LiveBlogPost[]> => {
    return loadPreviews(
      BLOG_COLLECTIONS,
      (id, data) => ({
        ...mapArticlePreview(id, data, "blog"),
        category: readString(data.category, "Property Insights"),
      })
    )
  },
  ["pv-homepage-blogs-v1"],
  { revalidate: 60 }
)