"use client"

/* eslint-disable @next/next/no-img-element -- Demo images can use local or external sample URLs. */

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react"
import { demoStays, formatPkr } from "@/lib/stays-demo"

/* PV_MORE_STAYS_NEARBY_V1 */

type Props = {
  currentId: string
  city: string
  area: string
  category: string
}

export default function MoreStaysNearby({
  currentId,
  city,
  area,
  category,
}: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [perPage, setPerPage] = useState(5)
  const [page, setPage] = useState(0)

  const listings = useMemo(() => {
    const cityName = city.trim().toLowerCase()

    return demoStays
      .filter(stay =>
        stay.id !== currentId &&
        stay.city.trim().toLowerCase() === cityName
      )
      .sort((a, b) => {
        const rank = (stay: typeof a) =>
          (stay.area.toLowerCase() === area.toLowerCase() ? 2 : 0) +
          (stay.category.toLowerCase() === category.toLowerCase() ? 1 : 0)

        return rank(b) - rank(a)
      })
  }, [currentId, city, area, category])

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth
      setPerPage(
        width >= 1280 ? 5 :
        width >= 1024 ? 4 :
        width >= 640 ? 2 : 2
      )
    }

    const frame = requestAnimationFrame(update)
    window.addEventListener("resize", update)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", update)
    }
  }, [])

  const pages = Math.max(1, Math.ceil(listings.length / perPage))
  const visiblePage = Math.min(page, pages - 1)

  /* PV_STAYS_CAROUSEL_PAGE_FIX_V2
   * Advance by the actual number of visible cards.
   * Account for the carousel gap and incomplete final pages.
   */
  function getPageStep(element: HTMLDivElement) {
    const firstCard = element.firstElementChild as HTMLElement | null
    if (!firstCard) return element.clientWidth

    const gap = Number.parseFloat(
      window.getComputedStyle(element).columnGap
    ) || 0

    return (firstCard.getBoundingClientRect().width + gap) * perPage
  }

  function goToPage(nextPage: number) {
    const next = Math.max(0, Math.min(pages - 1, nextPage))
    const element = track.current
    if (!element) return

    const maxScroll = Math.max(
      0,
      element.scrollWidth - element.clientWidth
    )

    const target = Math.min(
      maxScroll,
      next * getPageStep(element)
    )

    element.scrollTo({
      left: Math.max(0, target),
      behavior: "smooth",
    })

    setPage(next)
  }

  function onScroll() {
    const element = track.current
    if (!element) return

    const maxScroll = Math.max(
      0,
      element.scrollWidth - element.clientWidth
    )

    if (maxScroll <= 0) {
      setPage(0)
      return
    }

    if (element.scrollLeft >= maxScroll - 2) {
      setPage(pages - 1)
      return
    }

    const step = getPageStep(element)
    if (step <= 0) return

    const next = Math.round(element.scrollLeft / step)

    setPage(
      Math.max(0, Math.min(pages - 1, next))
    )
  }
  if (listings.length === 0) return null

  return (
    <section
      aria-label="More stays nearby"
      className="mt-14 border-t border-slate-200 pt-9 pb-10"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#102B4D] sm:text-2xl">
            More stays nearby
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Explore other sample stays in {city}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span className="text-sm tabular-nums text-slate-600">
            {visiblePage + 1} / {pages}
          </span>

          <button
            type="button"
            onClick={() => goToPage(visiblePage - 1)}
            disabled={visiblePage === 0}
            aria-label="Previous stays"
            className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#102B4D] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft className="size-5" />
          </button>

          <button
            type="button"
            onClick={() => goToPage(visiblePage + 1)}
            disabled={visiblePage >= pages - 1}
            aria-label="Next stays"
            className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#102B4D] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        aria-label="Suggested nearby stays"
        className="flex snap-x snap-mandatory gap-2 sm:gap-4 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {listings.map(stay => (
          <Link
            key={stay.id}
            href={`/stays/${encodeURIComponent(stay.id)}`}
            className="group block min-w-0 w-[calc((100%-8px)/2)] shrink-0 snap-start sm:w-[calc((100%-16px)/2)] lg:w-[calc((100%-48px)/4)] xl:w-[calc((100%-64px)/5)]"
          >
            <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden rounded-xl sm:rounded-2xl bg-slate-100">
              <img
                src={stay.image}
                alt={`Illustrative photo of ${stay.title}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

              <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold text-[#102B4D]">
                SAMPLE
              </span>
            </div>

            <h3 className="mt-2 line-clamp-2 min-h-9 text-xs font-bold leading-[18px] text-[#102B4D] group-hover:underline sm:mt-3 sm:min-h-10 sm:text-sm sm:leading-5">
              {stay.title}
            </h3>

            <p className="mt-1 flex min-w-0 items-center gap-1 text-[10px] text-slate-500 sm:text-xs">
              <MapPin className="size-3.5 shrink-0" />
              <span className="truncate">
                {stay.area}, {stay.city}
              </span>
            </p>

            <p className="mt-2 text-xs text-slate-700 sm:text-sm">
              <strong>{formatPkr(stay.price)}</strong>
              <span className="text-xs text-slate-500"> / night</span>
            </p>

            <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
              {stay.beds} bedroom{stay.beds !== 1 ? "s" : ""}
              {" · "}
              {stay.guests} guest{stay.guests !== 1 ? "s" : ""}
            </p>
          </Link>
        ))}
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        Sample properties and prices are illustrative.
        Availability and reviews are not verified.
      </p>
    </section>
  )
}