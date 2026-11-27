"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react"

import {
  getApprovedPropertyPage,
  getFeaturedPropertyPage,
  type FirebaseProperty,
  type PropertyPageCursor
} from "@/lib/firebase/properties"

export function usePropertyCursor(
  mode: "all" | "featured" = "all"
) {
  const [properties, setProperties] =
    useState<FirebaseProperty[]>([])

  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState("")

  const cursor = useRef<PropertyPageCursor | null>(null)
  const busy = useRef(false)
  const active = useRef(false)
  const more = useRef(true)
  const generation = useRef(0)

  const loadMore = useCallback(async () => {
    if (!active.current || busy.current || !more.current) return

    const token = generation.current

    busy.current = true
    setError("")

    if (cursor.current === null) setLoading(true)
    else setLoadingMore(true)

    try {
      const fetchPage = mode === "featured"
        ? getFeaturedPropertyPage
        : getApprovedPropertyPage

      const next = await fetchPage(cursor.current, 24)

      if (!active.current || token !== generation.current) return

      setProperties(previous => {
        const unique = new Map(
          previous.map(item => [item.id, item])
        )

        next.properties.forEach(item =>
          unique.set(item.id, item)
        )

        return [...unique.values()]
      })

      cursor.current = next.cursor
      more.current = next.hasMore
      setHasMore(next.hasMore)

      console.info(
        "[PV Cursor]",
        mode,
        "Fetched:",
        next.documentsFetched,
        "Has more:",
        next.hasMore
      )

    } catch (err) {
      if (!active.current || token !== generation.current) return

      console.error("Property cursor failed:", err)
      setError("Unable to load listings. Please retry.")

    } finally {
      if (active.current && token === generation.current) {
        busy.current = false
        setLoading(false)
        setLoadingMore(false)
      }
    }
  }, [mode])

  useEffect(() => {
    active.current = true
    generation.current++
    cursor.current = null
    more.current = true
    busy.current = false

    setProperties([])
    setHasMore(true)
    setLoading(true)
    setLoadingMore(false)

    void loadMore()

    return () => {
      active.current = false
      generation.current++
    }
  }, [loadMore])

  return {
    properties,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore
  }
}