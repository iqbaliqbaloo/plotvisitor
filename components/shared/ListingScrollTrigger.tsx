"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"

export default function ListingScrollTrigger({
  hasMore,
  onLoadMore,
  loading = false,
  error = ""
}: {
  hasMore: boolean
  onLoadMore: () => void | Promise<void>
  loading?: boolean
  error?: string
}) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [manual, setManual] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setManual(true)
      return
    }

    const element = sentinel.current

    if (!element || !hasMore || loading || error) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect()
          void onLoadMore()
        }
      },
      { rootMargin: "600px" }
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [hasMore, loading, error, onLoadMore])

  if (!hasMore && !error) return null

  return (
    <div
      ref={sentinel}
      data-pv-listing-scroll
      className="col-span-full flex min-h-10 flex-col items-center justify-center gap-3 py-3"
      aria-live="polite"
    >
      {loading && (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="size-4 animate-spin" />
          Loading more listings...
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={() => void onLoadMore()}
        className={error || manual
          ? "rounded-xl border px-5 py-2 text-sm font-semibold"
          : "sr-only focus:not-sr-only"}
      >
        {error ? "Retry" : "Load more listings"}
      </button>
    </div>
  )
}