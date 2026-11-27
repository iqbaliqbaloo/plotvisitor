import {
  collection,
  limit,
  orderBy,
  getDoc,
  doc,
  where,
  getDocs,
  onSnapshot,
  query,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  firebaseDb,
} from "@/lib/firebase/client"

export interface ArticleSection {
  heading?: string
  paragraphs: string[]
}

export interface LiveNewsArticle {
  id: string
  slug: string
  title: string
  city: string
  date: string
  readTime: string
  excerpt: string
  sections: ArticleSection[]
  imageUrl?: string
  published: boolean
  createdAt?: unknown
  updatedAt?: unknown
}

export interface LiveBlogPost {
  id: string
  slug: string
  title: string
  category: string
  date: string
  readTime: string
  excerpt: string
  sections: ArticleSection[]
  imageUrl?: string
  published: boolean
  createdAt?: unknown
  updatedAt?: unknown
}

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

function watchCollections<T>({
  names,
  mapper,
  callback,
  onError,
}: {
  names: string[]

  mapper: (
    id: string,
    data: DocumentData
  ) => T & {
    id: string
    date: string
    published: boolean
  }

  callback: (
    items: T[]
  ) => void

  onError?: (
    error: Error
  ) => void
}): Unsubscribe {
  const results =
    new Map<
      string,
      (
        T & {
          id: string
          date: string
          published: boolean
        }
      )[]
    >()

  const emit = () => {
    const unique =
      new Map<
        string,
        T & {
          id: string
          date: string
          published: boolean
        }
      >()

    for (
      const items of
        results.values()
    ) {
      for (
        const item of
          items
      ) {
        if (
          !item.published
        ) {
          continue
        }

        if (
          !unique.has(
            item.id
          )
        ) {
          unique.set(
            item.id,
            item
          )
        }
      }
    }

    callback(
      Array.from(
        unique.values()
      ).sort(
        (
          a,
          b
        ) =>
          dateMillis(
            b.date
          ) -
          dateMillis(
            a.date
          )
      )
    )
  }

  const unsubscribers =
    names.map(
      (
        name
      ) =>
        onSnapshot(
          query(
            collection(
              firebaseDb,
              name
            )
          ),

          (
            snapshot
          ) => {
            results.set(
              name,

              snapshot.docs.map(
                (
                  item
                ) =>
                  mapper(
                    item.id,
                    item.data()
                  )
              )
            )

            emit()
          },

          (
            error
          ) => {
            console.warn(
              `Unable to read ${name}:`,
              error
            )

            onError?.(
              error
            )
          }
        )
    )

  return () => {
    unsubscribers.forEach(
      (
        unsubscribe
      ) =>
        unsubscribe()
    )
  }
}

export function watchNews(
  callback: (
    items:
      LiveNewsArticle[]
  ) => void,

  onError?: (
    error: Error
  ) => void
) {
  return watchCollections({
    names:
      NEWS_COLLECTIONS,

    mapper:
      mapNews,

    callback,

    onError,
  })
}

export function watchBlogs(
  callback: (
    items:
      LiveBlogPost[]
  ) => void,

  onError?: (
    error: Error
  ) => void
) {
  return watchCollections({
    names:
      BLOG_COLLECTIONS,

    mapper:
      mapBlog,

    callback,

    onError,
  })
}

// PV_ARTICLE_LOOKUP_V2

type ArticleLookupItem = {
  id: string
  slug: string
  published: boolean
}

async function findArticle<T extends ArticleLookupItem>(
  names: string[],
  mapper: (id: string, data: DocumentData) => T,
  requestedSlug: string
): Promise<T | null> {
  const slug = requestedSlug.trim()

  if (!slug || slug.includes("/")) return null

  const direct = await Promise.allSettled(
    names.map(async name => {
      const results = await Promise.allSettled([
        getDoc(doc(firebaseDb, name, slug)),
        getDocs(query(
          collection(firebaseDb, name),
          where("slug", "==", slug)
        ))
      ])

      const byId = results[0]

      if (byId.status === "fulfilled" && byId.value.exists()) {
        const item = mapper(byId.value.id, byId.value.data())
        if (item.published) return item
      }

      const matches = results[1]

      if (matches.status === "fulfilled") {
        for (const found of matches.value.docs) {
          const item = mapper(found.id, found.data())
          if (item.published && item.slug === slug) return item
        }
      }

      return null
    })
  )

  for (const result of direct) {
    if (result.status === "fulfilled" && result.value) {
      return result.value
    }
  }

  // Preserve older URLs generated from article titles.
  const snapshots = await Promise.allSettled(
    names.map(name => getDocs(collection(firebaseDb, name)))
  )

  const seen = new Set<string>()

  for (const result of snapshots) {
    if (result.status !== "fulfilled") continue

    for (const document of result.value.docs) {
      const item = mapper(document.id, document.data())

      if (!item.published || seen.has(item.id)) continue
      seen.add(item.id)

      if (item.slug === slug || item.id === slug) {
        return item
      }
    }
  }

  if (snapshots.every(result => result.status === "rejected")) {
    throw new Error("Unable to load article collections.")
  }

  return null
}

export async function getNewsBySlug(slug: string) {
  return findArticle(NEWS_COLLECTIONS, mapNews, slug)
}

export async function getBlogBySlug(slug: string) {
  return findArticle(BLOG_COLLECTIONS, mapBlog, slug)
}

// PV_LIGHTWEIGHT_ARTICLE_PREVIEW_V1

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

// PV_LIMITED_HOMEPAGE_CONTENT_V1

function watchLimitedHomepageContent<
  T extends {
    id: string
    slug: string
    date: string
    published: boolean
  }
>(
  names: string[],
  mapper: (id: string, data: DocumentData) => T,
  callback: (items: T[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const groups = new Map<string, T[]>()
  const stops: Unsubscribe[] = []

  let closed = false
  let usingFallback = false
  let fallbackStop: Unsubscribe | null = null

  const fallback = () => {
    if (closed || usingFallback) return

    usingFallback = true
    stops.forEach(stop => stop())

    fallbackStop = watchCollections({
      names,
      mapper,
      callback: items => {
        if (!closed) callback(items.slice(0, 4))
      },
      onError,
    })
  }

  const emit = () => {
    if (closed || usingFallback) return

    if (groups.size !== names.length) return

    const unique = new Map<string, T>()

    for (const name of names) {
      for (const item of groups.get(name) ?? []) {
        if (!item.published) continue

        if (!unique.has(item.id)) {
          unique.set(item.id, item)
        }
      }
    }

    const latest = Array.from(unique.values())
      .sort((a, b) =>
        dateMillis(b.date) - dateMillis(a.date)
      )
      .slice(0, 4)

    if (latest.length < 4) {
      fallback()
      return
    }

    callback(latest)
  }

  try {
    for (const name of names) {
      if (usingFallback || closed) break

      const stop = onSnapshot(
        query(
          collection(firebaseDb, name),
          orderBy("createdAt", "desc"),
          limit(20)
        ),
        snapshot => {
          if (closed || usingFallback) return

          groups.set(
            name,
            snapshot.docs.map(item =>
              mapper(item.id, item.data())
            )
          )

          emit()
        },
        error => {
          console.warn(
            "Limited homepage content query failed:",
            name,
            error
          )

          fallback()
        }
      )

      stops.push(stop)

      if (usingFallback) stop()
    }
  } catch {
    fallback()
  }

  return () => {
    closed = true
    stops.forEach(stop => stop())
    fallbackStop?.()
  }
}

export function watchHomepageNews(
  callback: (items: LiveNewsArticle[]) => void,
  onError?: (error: Error) => void
) {
  return watchLimitedHomepageContent(
    NEWS_COLLECTIONS,
    (id, data): LiveNewsArticle => ({
      ...mapArticlePreview(id, data, "news"),
      city: readString(data.city, "Pakistan"),
    }),
    callback,
    onError
  )
}

export function watchHomepageBlogs(
  callback: (items: LiveBlogPost[]) => void,
  onError?: (error: Error) => void
) {
  return watchLimitedHomepageContent(
    BLOG_COLLECTIONS,
    (id, data): LiveBlogPost => ({
      ...mapArticlePreview(id, data, "blog"),
      category: readString(data.category, "Property Insights"),
    }),
    callback,
    onError
  )
}
