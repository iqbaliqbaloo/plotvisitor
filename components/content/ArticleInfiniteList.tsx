"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react"

import Link from "next/link"
import {
  Newspaper,
  BookOpen,
  Loader2
} from "lucide-react"

import Container from "@/components/shared/Container"
import ContentCard from "@/components/content/ContentCard"
import { formatDisplayDate } from "@/lib/content-utils"

import { loadMoreArticles } from "@/lib/firebase/article-cursor-action"

import type {
  ArticleKind,
  ArticleScrollPage
} from "@/lib/firebase/article-list-server"

export default function ArticleInfiniteList({
  kind,
  initial,
  error: initialError
}: {
  kind: ArticleKind
  initial: ArticleScrollPage
  error?: string
}) {
  const [items, setItems] = useState(initial.items)
  const [cursor, setCursor] = useState(initial.cursor)
  const [hasMore, setHasMore] = useState(initial.hasMore)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const sentinel = useRef<HTMLDivElement>(null)
  const busy = useRef(false)

  const news = kind === "news"
  const title = news ? "News" : "Blogs"
  const base = news ? "/content/news" : "/content/blogs"

  const load = useCallback(async () => {
    if (busy.current || !cursor || !hasMore) return

    busy.current = true
    setLoading(true)
    setError("")

    try {
      const next = await loadMoreArticles(kind, cursor)

      setItems(previous => {
        const unique = new Map(
          previous.map(item => [item.id, item])
        )

        for (const item of next.items) {
          if (!unique.has(item.id)) {
            unique.set(item.id, item)
          }
        }

        return [...unique.values()]
      })

      setCursor(next.cursor)
      setHasMore(next.hasMore)

    } catch {
      setError("Unable to load more articles. Please retry.")
    } finally {
      busy.current = false
      setLoading(false)
    }
  }, [kind, cursor, hasMore])

  useEffect(() => {
    const element = sentinel.current

    if (
      !element ||
      !hasMore ||
      loading ||
      error ||
      initialError ||
      typeof IntersectionObserver === "undefined"
    ) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          void load()
        }
      },
      { rootMargin: "300px" }
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [hasMore, loading, error, initialError, load])

  return (
    <main className="w-full py-10 md:py-14">
      <Container>
        <div className="flex w-full flex-col gap-8">

          <h1 className="text-center text-3xl font-bold text-foreground md:text-4xl">
            {title}
          </h1>

          {initialError ? (
            <div className="py-12 text-center text-sm text-destructive">
              <p>{initialError}</p>

              <Link
                href={base}
                prefetch={false}
                className="mt-4 inline-block underline"
              >
                Try again
              </Link>
            </div>
          ) : (
            <>
              <div
                data-pv-article-grid={kind}
                className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
              >
                {items.map(article => (
                  <ContentCard
                    key={article.id}
                    href={`${base}/${article.slug}`}
                    title={article.title}
                    date={article.date
                      ? formatDisplayDate(article.date)
                      : ""}
                    readTime={article.readTime}
                    imageUrl={article.imageUrl}
                    icon={news ? Newspaper : BookOpen}
                  />
                ))}

                {loading && Array.from(
                  { length: 4 },
                  (_, index) => (
                    <div
                      key={`skeleton-${index}`}
                      aria-hidden="true"
                      className="animate-pulse overflow-hidden rounded-xl border bg-card motion-reduce:animate-none"
                    >
                      <div className="aspect-video bg-muted" />

                      <div className="space-y-3 p-4">
                        <div className="h-3 w-full rounded bg-muted" />
                        <div className="h-3 w-2/3 rounded bg-muted" />
                      </div>
                    </div>
                  )
                )}
              </div>

              {hasMore && (
                <div
                  ref={sentinel}
                  data-pv-article-sentinel
                  aria-live="polite"
                  className="flex min-h-10 flex-col items-center justify-center gap-3"
                >
                  {loading && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      Loading more {title.toLowerCase()}...
                    </p>
                  )}

                  {error && (
                    <p role="alert" className="text-sm text-destructive">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void load()}
                    className={error
                      ? "rounded-xl border px-5 py-2 text-sm font-semibold"
                      : "sr-only focus:not-sr-only"}
                  >
                    {error
                      ? "Retry"
                      : `Load more ${title.toLowerCase()}`}
                  </button>
                </div>
              )}

              {!hasMore && (
                <p
                  role="status"
                  className="py-4 text-center text-sm text-muted-foreground"
                >
                  {items.length
                    ? `You have reached the end of the ${title.toLowerCase()}.`
                    : "No published articles yet."}
                </p>
              )}
            </>
          )}

        </div>
      </Container>
    </main>
  )
}