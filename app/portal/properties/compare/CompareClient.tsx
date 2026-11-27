"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { buildCompareFields } from "@/lib/property-compare-fields"
import Image from "next/image"
import { Check, GitCompareArrows, MapPin, Plus, X } from "lucide-react"
import { type FirebaseProperty, watchApprovedProperties } from "@/lib/firebase/properties"
import {
  getCompareSnapshot,
  getServerCompareSnapshot,
  parseCompareIds,
  subscribeCompare,
  toggleCompareId,
} from "@/lib/property-compare-selection"

type Property = {
  source: FirebaseProperty
  id: string
  imageUrl: string
  slug: string
  title: string
  city: string
  location: string
  purpose: string
  type: string
  subtype: string
  price: number
  area: string
  bedrooms: string
  bathrooms: string
}

function compareImageUrl(value: unknown): string {
  if (typeof value === "string") return value.trim()
  if (Array.isArray(value)) {
    for (const item of value) {
      const url = compareImageUrl(item)
      if (url) return url
    }
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>
    for (const key of ["url", "downloadURL", "downloadUrl", "src", "imageUrl"]) {
      const url = record[key]
      if (typeof url === "string" && url.trim()) return url.trim()
    }
  }
  return ""
}
function normalize(p: FirebaseProperty): Property {
  const extra = p as unknown as Record<string, unknown>
  const size = p.size
  const unit = p.sizeUnit || p.sizeType || ""
  const area = size != null && Number(size) > 0
    ? `${size} ${unit}`.trim()
    : typeof p.area === "string" && p.area.trim()
      ? p.area.trim()
      : "Not specified"
  return {
    source: p,
    id: p.propertyId || p.id,
    imageUrl: compareImageUrl(
      extra.images ?? extra.imageUrls ?? extra.photos ??
      extra.coverImage ?? extra.coverImageUrl ??
      extra.thumbnailUrl ?? extra.imageUrl ?? extra.image
    ),
    slug: p.slug || p.propertyId || p.id,
    title: p.title || "Untitled property",
    city: p.city || "",
    location: p.location || p.city || "Not specified",
    purpose: p.purpose || p.listingType || "Not specified",
    type: p.propertyType || p.type || "Not specified",
    subtype: String(p.propertySubtype || "Not specified"),
    price: typeof p.price === "number"
      ? p.price
      : (p.priceLacs || 0) * 100000,
    area,
    bedrooms: p.bedrooms ? String(p.bedrooms) : "—",
    bathrooms: p.bathrooms ? String(p.bathrooms) : "—",
  }
}

const money = (n: number) =>
  n > 0 ? `Rs ${n.toLocaleString("en-PK")}` : "Price on request"

export default function CompareClient() {
  const [items, setItems] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [preferred, setPreferred] = useState("")
  const [highlight, setHighlight] = useState(true)
  const [preview, setPreview] = useState<{ src: string; title: string } | null>(null)



  const snapshot = useSyncExternalStore(
    subscribeCompare,
    getCompareSnapshot,
    getServerCompareSnapshot
  )

  const selected = useMemo(() => parseCompareIds(snapshot), [snapshot])

  useEffect(() => {
    return watchApprovedProperties(
      records => {
        setItems(records.map(normalize))
        setLoading(false)
      },
      () => {
        setError("Unable to load approved properties.")
        setLoading(false)
      }
    )
  }, [])

  const compared = selected
    .map(id => items.find(p => p.id === id))
    .filter((p): p is Property => Boolean(p))

  const fields = buildCompareFields(compared.map(p => p.source)).map(field => ({
    label: field.label,
    value: (p: Property) => field.value(p.source),
  }))
  return (
    <main className="mx-auto w-full max-w-6xl rounded-2xl border border-slate-200 bg-white p-4 text-[#102B4D] shadow-sm sm:p-5">
      {preview && (
        <div role="dialog" aria-modal="true"
          aria-label="Property image preview"
          onClick={e => {
            if (e.target === e.currentTarget) setPreview(null)
          }}
          onKeyDown={e => {
            if (e.key === "Escape") setPreview(null)
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4">
          <div className="relative w-full max-w-5xl rounded-xl bg-white p-3 shadow-2xl">
            <button type="button" autoFocus
              onClick={() => setPreview(null)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-[#102B4D] shadow-lg hover:bg-slate-100">
              <X className="size-5" />
            </button>
            <Image src={preview.src} alt={preview.title}
              width={1600} height={1000} unoptimized
              className="max-h-[78vh] w-full rounded-lg object-contain" />
            <p className="mt-2 px-1 text-sm font-semibold text-[#102B4D]">
              {preview.title}
            </p>
          </div>
        </div>
      )}
      <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Compare Properties</h1>
          <p className="mt-1 text-xs text-slate-500">
            See the differences and choose your best property.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">
          {selected.length} of 3 selected
        </span>
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-lg bg-[#102B4D] px-3 py-2 text-xs font-semibold">
          <GitCompareArrows className="size-4 text-[#D3A521]" />
          Side-by-side comparison
        </span>
        <span className="text-xs text-slate-500">
          Remove a property to add a different one.
        </span>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-300">{error}</p>}
      {loading && <p className="py-10 text-center text-sm">Loading properties...</p>}

      {!loading && selected.length === 0 && (
        <div className="rounded-xl border border-slate-200 p-10 text-center">
          <GitCompareArrows className="mx-auto mb-3 size-9 text-[#D3A521]" />
          <h2 className="text-base font-bold">No properties selected</h2>
          <p className="mt-2 text-sm text-slate-500">
            Open a property listing and click Add to Compare.
          </p>
          <Link href="/portal/properties/search"
            className="mt-5 inline-flex rounded-lg bg-[#102B4D] px-4 py-2 text-sm font-semibold">
            Browse Properties
          </Link>
        </div>
      )}

      {!loading && selected.length > 0 && compared.length === 0 && (
        <p className="rounded-lg border border-slate-200 p-4 text-sm">
          Your selected properties could not be found among approved listings.
          Remove unavailable selections from the property listing pages.
        </p>
      )}

      {compared.length > 0 && (
        <>
          <div className="overflow-x-auto pb-2">
            <div className="grid min-w-[600px] gap-3"
              style={{gridTemplateColumns:`repeat(${compared.length}, minmax(190px, 1fr))`}}>
              {compared.map((p, index) => (
                <article key={p.id}
                  className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                    <span className="absolute left-2 top-2 z-20 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-[#B58A2A]">
                      PROPERTY {index + 1}
                    </span>
                    <button type="button"
                      onClick={() => toggleCompareId(p.id)}
                      aria-label={`Remove ${p.title} from comparison`}
                      className="absolute right-2 top-2 z-20 rounded-full bg-white p-1.5 text-[#102B4D] shadow hover:bg-slate-100">
                      <X className="size-4" />
                    </button>
                    {p.imageUrl ? (
                      <button type="button"
                        onClick={() => setPreview({ src: p.imageUrl, title: p.title })}
                        aria-label={`View larger image of ${p.title}`}
                        className="relative block h-full w-full cursor-zoom-in">
                        <Image src={p.imageUrl} alt={p.title}
                          fill unoptimized sizes="(max-width: 768px) 90vw, 33vw"
                          className="object-cover transition-transform hover:scale-105" />
                        <span className="absolute bottom-2 right-2 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#102B4D] shadow">
                          View Image
                        </span>
                      </button>
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-slate-500">
                        No Image Available
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3">
<h2 className="mb-3 line-clamp-2 text-sm font-bold text-[#102B4D]">
                      {p.title}
                    </h2>
                    <span className="text-[11px] text-slate-500">Asking Price</span>
                    <strong className="mt-1 text-lg text-[#D3A521]">
                      {money(p.price)}
                    </strong>
                    <span className="mt-2 flex items-start gap-1 text-xs text-slate-500">
                      <MapPin className="mt-0.5 size-3 shrink-0" />
                      {p.location}
                    </span>

                    <div className="my-3 border-t border-slate-200" />
                    {[
                      ["Type", p.type],
                      ["Area", p.area],
                      ["Bedrooms", p.bedrooms],
                      ["Bathrooms", p.bathrooms],
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-3 py-1.5 text-xs">
                        <span className="text-slate-500">{label}</span>
                        <strong className="text-right font-semibold">{value}</strong>
                      </div>
                    ))}

                    <button type="button"
                      onClick={() => {
                        setPreferred(p.id)
                        try {
                          localStorage.setItem("pv:compare:preferred:v1", p.id)
                        } catch {}
                        window.location.assign(
                          `/portal/properties/${encodeURIComponent(p.slug)}`
                        )
                      }}
                      className={`mt-auto flex w-full items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${
                        preferred === p.id
                          ? "border-[#D3A521] bg-[#102B4D] text-white"
                          : "border-slate-300 hover:border-[#D3A521]"
                      }`}>
                      <Check className={`size-4 ${preferred === p.id ? "text-[#D3A521]" : "text-[#999]"}`} />
                      {preferred === p.id ? "My Preferred Property" : "Choose as Preferred"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="my-5 border-t border-slate-200" />

          <section aria-label="Detailed property comparison">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold">Detailed Comparison</h2>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
                <input type="checkbox" checked={highlight}
                  onChange={e => setHighlight(e.target.checked)}
                  className="accent-[#D3A521]" />
                Highlight differences
              </label>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[650px]">
                <div className="grid border-b border-slate-200 py-2 text-xs font-bold"
                  style={{gridTemplateColumns:`130px repeat(${compared.length}, minmax(170px, 1fr))`}}>
                  <span>Feature</span>
                  {compared.map((p, i) => (
                    <span key={p.id} className="px-2">Property {i + 1}</span>
                  ))}
                </div>

                {fields.map(field => {
                  const values = compared.map(field.value)
                  const different = new Set(values.filter(v => v !== "Not applicable" && v !== "Not specified")).size > 1
                  return (
                    <div key={field.label}
                      className="grid items-center border-b border-slate-100 py-2 text-xs"
                      style={{gridTemplateColumns:`130px repeat(${compared.length}, minmax(170px, 1fr))`}}>
                      <strong className="pr-2">{field.label}</strong>
                      {compared.map((p, i) => (
                        <div key={p.id} className="px-2">
                          <div className={`rounded px-2 py-1.5 ${
                            highlight && different
                              ? "bg-[#FFF4D8] text-[#102B4D]"
                              : "bg-slate-50"
                          }`}>
                            {values[i]}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          
        </>
      )}

      <footer className="mt-5 flex flex-col items-center justify-center gap-3 text-center">
        <span className="text-xs text-slate-500">
          {selected.length} of 3 properties in comparison
        </span>
        <Link href="/portal/properties/search"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold hover:border-[#D3A521]">
          <Plus className="size-4" />
          Browse More Properties
        </Link>
      </footer>
    </main>
  )
}
