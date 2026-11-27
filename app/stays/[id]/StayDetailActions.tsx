"use client"

import { useEffect, useState } from "react"
import { Check, Heart, Share2 } from "lucide-react"

const STORAGE_KEY = "pv-short-stay-detail-favourites-v1"

type Props = {
  stayId: string
  title: string
}

export default function StayDetailActions({
  stayId,
  title,
}: Props) {
  const [saved, setSaved] = useState(false)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const data: unknown = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "[]"
        )

        if (Array.isArray(data)) {
          setSaved(data.includes(stayId))
        }
      } catch {
        // Storage is optional.
      }
    }, 0)

    return () => window.clearTimeout(timer)
  }, [stayId])

  function toggleSaved() {
    try {
      const data: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      )

      const existing = Array.isArray(data)
        ? data.filter((id): id is string => typeof id === "string")
        : []

      const next = existing.includes(stayId)
        ? existing.filter(id => id !== stayId)
        : [...existing, stayId]

      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSaved(next.includes(stayId))
    } catch {
      setNotice("Unable to save on this device.")
    }
  }

  async function share() {
    const url = window.location.href

    try {
      if (navigator.share) {
        await navigator.share({ title, url })
        return
      }

      await navigator.clipboard.writeText(url)
      setNotice("Property link copied.")
    } catch (error) {
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        return
      }

      setNotice("Unable to share automatically. Copy the page URL.")
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => void share()}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#102B4D] transition hover:border-[#B58A2A] hover:bg-amber-50"
        aria-label="Share property"
      >
        <Share2 className="size-4" />
        Share
      </button>

      <button
        type="button"
        onClick={toggleSaved}
        aria-label={saved ? "Remove saved property" : "Save property"}
        aria-pressed={saved}
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#102B4D] transition hover:border-[#B58A2A] hover:bg-amber-50"
      >
        <Heart
          className={`size-4 ${
            saved ? "fill-rose-500 text-rose-500" : ""
          }`}
        />
        {saved ? "Saved" : "Save"}
      </button>

      {notice && (
        <span
          role="status"
          className="inline-flex items-center gap-1 text-xs text-slate-600"
        >
          <Check className="size-3.5" />
          {notice}
        </span>
      )}
    </div>
  )
}