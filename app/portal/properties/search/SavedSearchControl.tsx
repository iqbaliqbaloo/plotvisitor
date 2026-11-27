"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Bookmark, Trash2 } from "lucide-react"

type SavedSearch = {
  id: string
  label: string
  query: string
}

const STORAGE_KEY = "plotvisitor-saved-property-searches-v1"

function loadSearches(): SavedSearch[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    if (!Array.isArray(value)) return []
    return value.filter(
      (item): item is SavedSearch =>
        typeof item.id === "string" &&
        typeof item.label === "string" &&
        typeof item.query === "string"
    ).slice(0, 30)
  } catch {
    return []
  }
}

export default function SavedSearchControl() {
  const router = useRouter()
  const params = useSearchParams()

  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState<SavedSearch[]>([])
  const [message, setMessage] = useState("")

  const current = params.toString()

  const toggle = () => {
    setSaved(loadSearches())
    setMessage("")
    setOpen((value) => !value)
  }

  const save = () => {
    try {
      const existing = loadSearches()

      if (existing.some((item) => item.query === current)) {
        setSaved(existing)
        setMessage("This search is already saved.")
        setOpen(true)
        return
      }

      const purpose =
        params.get("mode") === "commercial"
          ? "Commercial"
          : ["rent", "Rent"].includes(
              params.get("purpose") || params.get("mode") || ""
            )
            ? "Rent"
            : params.get("mode") === "rent"
              ? "Rent"
              : "Buy"

      const label = [
        purpose,
        params.get("propertySubtype") || params.get("propertyType"),
        params.get("city"),
        params.get("q"),
      ].filter(Boolean).join(" · ") || "All Properties"

      const next = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          label,
          query: current,
        },
        ...existing,
      ].slice(0, 30)

      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSaved(next)
      setMessage("Search saved in this browser.")
      setOpen(true)
    } catch {
      setMessage("Browser storage is unavailable. Search could not be saved.")
      setOpen(true)
    }
  }

  const remove = (id: string) => {
    try {
      const next = loadSearches().filter((item) => item.id !== id)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      setSaved(next)
      setMessage("Saved search removed.")
    } catch {
      setMessage("Unable to remove saved search.")
    }
  }

  return (
    <div className="relative z-30 flex items-center gap-2">
      <button
        type="button"
        onClick={save}
        data-saved={saved.some((item) => item.query === current)}
        className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#D5A51C] data-[saved=true]:!bg-[#102B4D] data-[saved=true]:!text-white px-3 text-xs font-bold text-[#102B4D] transition-colors hover:bg-[#E6B932] sm:text-sm"
      >
        <Bookmark size={15} />
        Save Search
      </button>

      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#102B4D] hover:bg-slate-50 sm:text-sm"
      >
        Saved Searches
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-[min(340px,85vw)] rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102B4D]">
              Your Saved Searches
            </h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close saved searches"
              className="px-2 text-slate-500 hover:text-slate-900"
            >
              ×
            </button>
          </div>

          {message && (
            <p role="status" className="mb-2 text-xs text-slate-600">
              {message}
            </p>
          )}

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {saved.length === 0 && (
              <p className="py-3 text-sm text-slate-500">
                No saved searches yet.
              </p>
            )}

            {saved.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2 rounded-lg bg-slate-50 p-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    router.push(
                      `/portal/properties/search${item.query ? `?${item.query}` : ""}`
                    )
                  }}
                  className="min-w-0 flex-1 text-left text-xs font-medium text-[#102B4D] hover:underline"
                >
                  {item.label}
                </button>

                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.label}`}
                  className="shrink-0 rounded-md p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Saved on this device and browser only.
          </p>
        </div>
      )}
    </div>
  )
}

