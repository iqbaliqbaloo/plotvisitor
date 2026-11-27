import "server-only"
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
  orderBy,
  limit,
  type DocumentData,
} from "firebase/firestore/lite"

import type {
  ArticleSection,
  LiveNewsArticle,
  LiveBlogPost,
} from "@/lib/firebase/content"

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

function getExcerpt(
  data: DocumentData
) {
  const directExcerpt =
    readString(
      data.excerpt ??
        data.summary ??
        data.shortDescription
    )

  if (
    directExcerpt
  ) {
    return stripHtml(
      directExcerpt
    )
  }

  const html =
    getEnglishHtml(
      data
    )

  const paragraphs =
    extractParagraphs(
      html
    )

  if (
    paragraphs.length >
    0
  ) {
    const text =
      paragraphs[0]

    return text.length >
      170
      ? `${text.slice(
          0,
          167
        )}...`
      : text
  }

  const plain =
    stripHtml(
      html
    )

  return plain.length >
    170
    ? `${plain.slice(
        0,
        167
      )}...`
    : plain
}

function normalizeSections(
  data: DocumentData
): ArticleSection[] {
  const html =
    getEnglishHtml(
      data
    )

  if (
    !html
  ) {
    return []
  }

  const heading =
    extractFirstHeading(
      html
    )

  const paragraphs =
    extractParagraphs(
      html
    )

  if (
    paragraphs.length ===
    0
  ) {
    return []
  }

  return [
    {
      ...(heading
        ? {
            heading,
          }
        : {}),

      paragraphs,
    },
  ]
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

function mapNews(
  id: string,
  data: DocumentData
): LiveNewsArticle {
  const title =
    getTitle(
      data,
      "News"
    )

  const slug =
    readString(
      data.slug
    ) ||
    createSlug(
      title,
      id
    )

  return {
    id,

    slug,

    title,

    city:
      readString(
        data.city,
        "Pakistan"
      ),

    date:
      timestampToDate(
        data.publishedAt ??
          data.publishDate ??
          data.createdAt ??
          data.updatedAt
      ),

    readTime:
      readString(
        data.readTime,
        "2 min read"
      ),

    excerpt:
      getExcerpt(
        data
      ),

    sections:
      normalizeSections(
        data
      ),

    imageUrl:
      getImageUrl(
        data
      ),

    published:
      isPublished(
        data
      ),

    createdAt:
      data.createdAt,

    updatedAt:
      data.updatedAt,
  }
}

function mapBlog(
  id: string,
  data: DocumentData
): LiveBlogPost {
  const title =
    getTitle(
      data,
      "Blog"
    )

  const slug =
    readString(
      data.slug
    ) ||
    createSlug(
      title,
      id
    )

  return {
    id,

    slug,

    title,

    category:
      readString(
        data.category,
        "Property Insights"
      ),

    date:
      timestampToDate(
        data.publishedAt ??
          data.publishDate ??
          data.createdAt ??
          data.updatedAt
      ),

    readTime:
      readString(
        data.readTime,
        "3 min read"
      ),

    excerpt:
      getExcerpt(
        data
      ),

    sections:
      normalizeSections(
        data
      ),

    imageUrl:
      getImageUrl(
        data
      ),

    published:
      isPublished(
        data
      ),

    createdAt:
      data.createdAt,

    updatedAt:
      data.updatedAt,
  }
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



// PV_ARTICLE_LIST_SERVER_V1

export type ArticleKind = "news" | "blog"

export type ArticleCardData = {
  id: string
  slug: string
  title: string
  date: string
  readTime: string
  imageUrl: string
}

const names = {
  news: ["news"],
  blog: ["blogs"],
}

const PAGE_SIZE = 24
const TTL = 60000

type IndexedCard = ArticleCardData & { collectionName: string }

type CacheEntry = {
  items: IndexedCard[]
  expires: number
}

const indexCache = new Map<ArticleKind, CacheEntry>()
const pending = new Map<ArticleKind, Promise<IndexedCard[]>>()

function getArticleDb() {
  const name = "pv-article-list-public"

  const app = getApps().find(item => item.name === name)
    ?? initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }, name)

  return getFirestore(app)
}

async function loadIndex(kind: ArticleKind): Promise<IndexedCard[]> {
  const db = getArticleDb()

  const snapshots = await Promise.all(
    names[kind].map(name =>
      getDocs(collection(db, name))
    )
  )

  const unique = new Map<string, IndexedCard>()

  for (const [index, snapshot] of snapshots.entries()) {
    for (const document of snapshot.docs) {
      const data = document.data()

      if (!isPublished(data) || unique.has(document.id)) continue

      const title = getTitle(
        data,
        kind === "news" ? "News" : "Blog"
      )

      unique.set(document.id, {
        collectionName: names[kind][index],
        id: document.id,
        slug: readString(data.slug) || createSlug(title, document.id),
        title,
        date: timestampToDate(
          data.publishedAt ??
          data.publishDate ??
          data.createdAt ??
          data.updatedAt
        ),
        readTime: readString(
          data.readTime,
          kind === "news" ? "2 min read" : "3 min read"
        ),
        imageUrl: getImageUrl(data),
      })
    }
  }

  return [...unique.values()].sort(
    (a, b) => dateMillis(b.date) - dateMillis(a.date)
  )
}

async function getIndex(kind: ArticleKind) {
  const cached = indexCache.get(kind)

  if (cached && cached.expires > Date.now()) {
    return cached.items
  }

  const active = pending.get(kind)

  if (active) return active

  const request = loadIndex(kind)
    .then(items => {
      indexCache.set(kind, {
        items,
        expires: Date.now() + TTL,
      })

      return items
    })
    .finally(() => {
      pending.delete(kind)
    })

  pending.set(kind, request)

  return request
}


// PV_LATEST_200_NEWS_V1

const MAX_PUBLIC_NEWS = 200

const getLatestNewsIndex = unstable_cache(
  async (): Promise<IndexedCard[]> => {
    const db = getArticleDb()

    const snapshots = await Promise.all(
      names.news.map(name =>
        getDocs(query(
          collection(db, name),
          orderBy("createdAt", "desc"),
          limit(MAX_PUBLIC_NEWS)
        ))
      )
    )

    const unique = new Map<string, IndexedCard>()

    for (const [index, snapshot] of snapshots.entries()) {
      for (const document of snapshot.docs) {
        const data = document.data()

        if (!isPublished(data) || unique.has(document.id)) {
          continue
        }

        const title = getTitle(data, "News")

        unique.set(document.id, {
          collectionName: names.news[index],
          id: document.id,
          title,
          slug: readString(data.slug) ||
            createSlug(title, document.id),
          date: timestampToDate(
            data.createdAt
          ),
          readTime: readString(
            data.readTime,
            "2 min read"
          ),
          imageUrl: getImageUrl(data),
        })
      }
    }

    return [...unique.values()]
      .sort((a, b) =>
        dateMillis(b.date) - dateMillis(a.date)
      )
      .slice(0, MAX_PUBLIC_NEWS)
  },
  ["pv-latest-200-news-v1"],
  { revalidate: 60 }
)

export async function getPublicArticlePage(
  kind: ArticleKind,
  requestedPage: unknown
) {
  const items = kind === "news"
    ? await getLatestNewsIndex()
    : await getIndex(kind)
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))

  const parsed = Number(requestedPage ?? 1)

  const page = Number.isSafeInteger(parsed)
    ? Math.min(totalPages, Math.max(1, parsed))
    : 1

  return {
    items: items.slice(
      (page - 1) * PAGE_SIZE,
      page * PAGE_SIZE
    ).map(({ collectionName, ...item }) => item),
    page,
    totalPages,
    totalItems: items.length,
  }
}


// PV_ARTICLE_DETAIL_SERVER_V1

type PublicArticleDetail = {
  id: string
  slug: string
  title: string
  date: string
  imageUrl?: string
  sections: ArticleSection[]
}

function mapPublicDetail(
  kind: ArticleKind,
  id: string,
  data: DocumentData
): PublicArticleDetail | null {
  if (!isPublished(data)) return null

  const article = kind === "news"
    ? mapNews(id, data)
    : mapBlog(id, data)

  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    date: article.date,
    imageUrl: article.imageUrl,
    sections: article.sections,
  }
}

async function loadPublicArticleDetail(
  kind: ArticleKind,
  requestedSlug: string
): Promise<PublicArticleDetail | null> {
  const slug = requestedSlug.trim()

  if (!slug || slug.includes("/")) return null

  const db = getArticleDb()

  // PV_FAST_INDEX_LOOKUP_V1

  const cachedIndex = indexCache.get(kind)

  if (cachedIndex && cachedIndex.expires > Date.now()) {
    const matches = cachedIndex.items.filter(
      item => item.slug === slug || item.id === slug
    )

    if (matches.length === 1) {
      const match = matches[0]

      // Only use the shortcut for an exact document-ID match.
      // Generated and stored slug precedence remains unchanged.
      if (match.id === slug && match.collectionName === names[kind][0]) {
        try {
          const started = Date.now()

          const snapshot = await getDoc(
            doc(db, match.collectionName, match.id)
          )

          if (snapshot.exists()) {
            const article = mapPublicDetail(
              kind,
              snapshot.id,
              snapshot.data()
            )

            if (article) {
              console.log(
                "[PV-TIMING] FAST DOCUMENT",
                kind,
                slug,
                Date.now() - started,
                "ms"
              )

              return article
            }
          }
        } catch (error) {
          console.warn("Fast article lookup failed; using existing lookup.", error)
        }
      }
    }
  }

  // Preserve existing document-ID and explicitly stored slug URLs.
  // PV_ARTICLE_TIMING_V1
  const pvDirectStart = Date.now()
  const direct = await Promise.allSettled(
    names[kind].map(async name => {
      const results = await Promise.allSettled([
        getDoc(doc(db, name, slug)),
        getDocs(query(
          collection(db, name),
          where("slug", "==", slug)
        )),
      ])

      const byId = results[0]

      if (byId.status === "fulfilled" && byId.value.exists()) {
        const article = mapPublicDetail(
          kind,
          byId.value.id,
          byId.value.data()
        )

        if (article) return article
      }

      const matches = results[1]

      if (matches.status === "fulfilled") {
        for (const found of matches.value.docs) {
          const article = mapPublicDetail(
            kind,
            found.id,
            found.data()
          )

          if (article?.slug === slug) return article
        }
      }

      return null
    })
  )

  console.log("[PV-TIMING] BODY DIRECT", kind, slug, Date.now() - pvDirectStart, "ms")
  for (const result of direct) {
    if (result.status === "fulfilled" && result.value) {
      return result.value
    }
  }

  // Older generated-title URLs reuse the cached server index.
  const pvIndexStart = Date.now()
  const index = await getIndex(kind)
  console.log("[PV-TIMING] BODY INDEX", kind, slug, Date.now() - pvIndexStart, "ms")

  for (const match of index) {
    if (match.slug !== slug && match.id !== slug) continue

    const snapshot = await getDoc(
      doc(db, match.collectionName, match.id)
    )

    if (!snapshot.exists()) continue

    const article = mapPublicDetail(
      kind,
      snapshot.id,
      snapshot.data()
    )

    if (article && (article.slug === slug || article.id === slug)) {
      return article
    }
  }

  return null
}


// PV_ARTICLE_RESPONSE_CACHE_V1

export const getPublicArticleDetail = unstable_cache(
  loadPublicArticleDetail,
  ["pv-public-article-detail-v1"],
  { revalidate: 60 }
)

// PV_ARTICLE_SCROLL_V3

export type ArticleCursor = {
  seconds: number
  nanoseconds: number
  id: string
  scanned: number
}

export type ArticleScrollPage = {
  items: ArticleCardData[]
  cursor: ArticleCursor | null
  hasMore: boolean
}

async function loadArticleScrollPage(
  kind: ArticleKind,
  after: ArticleCursor | null
): Promise<ArticleScrollPage> {
  const { Timestamp, documentId, startAfter } =
    await import("firebase/firestore/lite")

  const scanned = after?.scanned ?? 0

  const size = kind === "news"
    ? Math.min(PAGE_SIZE, Math.max(0, MAX_PUBLIC_NEWS - scanned))
    : PAGE_SIZE

  if (size === 0) {
    return { items: [], cursor: null, hasMore: false }
  }

  const db = getArticleDb()

  const snapshots = await Promise.all(
    names[kind].map(name =>
      getDocs(query(
        collection(db, name),
        orderBy("createdAt", "desc"),
        orderBy(documentId(), "desc"),
        ...(after ? [
          startAfter(
            new Timestamp(after.seconds, after.nanoseconds),
            after.id
          )
        ] : []),
        limit(size)
      ))
    )
  )

  const records = snapshots.flatMap(snapshot =>
    snapshot.docs.map(item => ({
      id: item.id,
      data: item.data(),
      time: item.data().createdAt
    }))
  )

  if (records.some(record =>
    !(record.time instanceof Timestamp)
  )) {
    throw new Error("Invalid article timestamp.")
  }

  records.sort((a, b) =>
    b.time.seconds - a.time.seconds ||
    b.time.nanoseconds - a.time.nanoseconds ||
    Buffer.compare(Buffer.from(b.id), Buffer.from(a.id))
  )

  const batch = records.slice(0, size)
  const unique = new Map<string, ArticleCardData>()

  for (const record of batch) {
    const { id, data } = record

    if (!isPublished(data) || unique.has(id)) continue

    const title = getTitle(
      data,
      kind === "news" ? "News" : "Blog"
    )

    unique.set(id, {
      id,
      title,
      slug: readString(data.slug) || createSlug(title, id),
      date: timestampToDate(
        kind === "news"
          ? data.createdAt
          : data.publishedAt ??
            data.publishDate ??
            data.createdAt ??
            data.updatedAt
      ),
      readTime: readString(
        data.readTime,
        kind === "news" ? "2 min read" : "3 min read"
      ),
      imageUrl: getImageUrl(data),
    })
  }

  const last = batch.at(-1)
  const nextCount = scanned + batch.length

  const hasMore =
    Boolean(last) &&
    (records.length > size ||
      snapshots.some(snapshot => snapshot.size === size)) &&
    (kind !== "news" || nextCount < MAX_PUBLIC_NEWS)

  return {
    items: [...unique.values()],
    cursor: last && hasMore ? {
      seconds: last.time.seconds,
      nanoseconds: last.time.nanoseconds,
      id: last.id,
      scanned: nextCount,
    } : null,
    hasMore,
  }
}

export const getArticleScrollPage = unstable_cache(
  loadArticleScrollPage,
  ["pv-article-scroll-v3"],
  { revalidate: 60 }
)

export async function getInitialArticleScrollPage(
  kind: ArticleKind,
  requestedPage: unknown
): Promise<ArticleScrollPage> {
  const parsed = Number(requestedPage ?? 1)

  const page = Number.isSafeInteger(parsed)
    ? Math.max(1, Math.min(kind === "news" ? 9 : 100, parsed))
    : 1

  let result = await getArticleScrollPage(kind, null)

  for (let index = 1; index < page; index++) {
    if (!result.hasMore || !result.cursor) break

    const next = await getArticleScrollPage(
      kind,
      result.cursor
    )

    if (!next.items.length && !next.hasMore) break

    result = next
  }

  return result
}