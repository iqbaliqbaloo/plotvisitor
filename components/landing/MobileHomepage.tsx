"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ToolIcon } from "@/components/landing/PropertyTools"
import { PropertyIcon } from "@/components/landing/QuickCategories"
import { House, Building2, Search, Mic, MapPin, ChevronDown, ArrowRight } from "lucide-react"
import {
  watchHomepageApprovedProperties,
} from "@/lib/firebase/properties"

/* PV_MOBILE_SPEED_B1 */
function useViewportMatch(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)

    update()

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update)
      return () => media.removeEventListener("change", update)
    }

    media.addListener(update)
    return () => media.removeListener(update)
  }, [query])

  return matches
}
type Purpose = "Sale" | "Rent" | "Commercial"

type Listing = {
  id: string
  title: string
  city: string
  price: number | null
  image: string
  slug: string
}

const cities = [
  "Lahore", "Karachi", "Islamabad",
  "Rawalpindi", "Faisalabad"
]

const propertyCategories = [
  { title: "House", desktopIcon: "house" as const, type: "House", subtype: "" },
  { title: "Flat", desktopIcon: "apartment" as const, type: "Apartment", subtype: "Flat" },
  { title: "Upper Portion", desktopIcon: "house" as const, type: "House", subtype: "Upper Portion" },
  { title: "Lower Portion", desktopIcon: "house" as const, type: "House", subtype: "Lower Portion" },
  { title: "Farm House", desktopIcon: "plot" as const, type: "House", subtype: "Farmhouse" },
  { title: "Room", desktopIcon: "apartment" as const, type: "Apartment", subtype: "Rental Apartment Room" },
]

const services = [
  { title: "Short Stay", href: "/stays", icon: "explorer" as const },
  { title: "Area Guide", href: "/tools/area-guide", icon: "area" as const },
  { title: "Plot Finder", href: "/tools/plot-finder", icon: "plot" as const },
  { title: "New Properties", href: "/portal/properties/latest", icon: "projects" as const },
  { title: "Cost Calculator", href: "/tools/construction-cost", icon: "calculator" as const },
  
]

export default function MobileHomepage({
  initialListings,
  initialLocations,
}: {
  initialListings?: Listing[]
  initialLocations?: { city: string; location: string }[]
} = {}) {
  const router = useRouter()
  const isMobileViewport = useViewportMatch("(width < 768px)")
  const [purpose, setPurpose] = useState<Purpose>("Sale")
  const [location, setLocation] = useState("")
  const [city, setCity] = useState("")
  const [cityOpen, setCityOpen] = useState(false)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState("")
  const [listings, setListings] = useState<Listing[]>(initialListings ?? [])
  const [knownLocations, setKnownLocations] = useState<string[]>([...new Set((initialLocations ?? []).map(item => item.location).filter(Boolean))])
  const [loaded, setLoaded] = useState(initialListings !== undefined); const [listingError, setListingError] = useState(false)

  useEffect(() => {
    if (!isMobileViewport) return
    if (initialListings !== undefined && initialLocations !== undefined) return
    return watchHomepageApprovedProperties(
      (items) => {
        const locations = new Set<string>(); const seen = new Set<string>()

        const approved = items
          .filter(item => item.approvalStatus?.trim().toLowerCase() === "approved")
          .map(item => {
            if (item.location) locations.add(item.location)

            const id = item.slug || item.propertyId || item.id

            return {
              id: item.id,
              title: item.title || "Property",
              city: item.city || "",
              price: typeof item.price === "number" && Number.isFinite(item.price) && item.price > 0
                ? item.price
                : typeof item.priceLacs === "number" && Number.isFinite(item.priceLacs) && Number.isFinite(item.priceLacs * 100000) && item.priceLacs > 0
                  ? item.priceLacs * 100000
                  : null,
              image: Array.isArray(item.imageUrls) &&
                typeof item.imageUrls[0] === "string"
                  ? item.imageUrls[0]
                  : "",
              slug: id,
            }
          })
          .filter(item => {
            const key = String(item.slug || item.id || "").trim()
            if (!key || seen.has(key)) return false
            seen.add(key)
            return true
          })

        setListings(approved); setListingError(false)
        setKnownLocations([...locations])
        setLoaded(true)
      },
      () => {
        setListingError(true)
        setLoaded(true)
      }
    )
  }, [initialListings, initialLocations, isMobileViewport])

  const suggestions = useMemo(() => {
    const term = location.trim().toLowerCase()
    if (!term) return []

    return knownLocations
      .filter(value => value.toLowerCase().includes(term))
      .slice(0, 5)
  }, [location, knownLocations])

  const performSearch = () => {
    const params = new URLSearchParams()
    if (purpose !== "Commercial") params.set("purpose", purpose === "Rent" ? "Rent" : "Sale")
    params.set("mode", purpose === "Sale" ? "buy" : purpose.toLowerCase())

    if (purpose === "Commercial") {
      params.set("propertyType", "Commercial")
    }
    if (city) params.set("city", city)
    if (location.trim()) params.set("q", location.trim())

    router.push("/portal/properties/search?" + params.toString())
  }

  const categoryUrl = (type: string, subtype: string) => {
    const params = new URLSearchParams()
    const rent = purpose === "Rent"
    params.set("purpose", rent ? "Rent" : "Sale")
    params.set("propertyType", type)
    if (subtype && !(subtype === "Rental Apartment Room" && !rent)) {
      params.set("propertySubtype", subtype)
    }
    return "/portal/properties/search?" + params.toString()
  }

  const startVoice = () => { if (listening) return;
    type Result = {
      results: ArrayLike<ArrayLike<{ transcript: string }>>
    }
    type Recognition = {
      lang: string
      interimResults: boolean
      onresult: ((event: Result) => void) | null
      onerror: (() => void) | null
      onend: (() => void) | null
      start: () => void
    }
    type RecognitionClass = new () => Recognition

    const voiceWindow = window as Window & {
      SpeechRecognition?: RecognitionClass
      webkitSpeechRecognition?: RecognitionClass
    }

    const Api =
      voiceWindow.SpeechRecognition ||
      voiceWindow.webkitSpeechRecognition

    if (!Api) {
      setNotice("Voice search is not supported in this browser.")
      return
    }

    const recognition = new Api()
    recognition.lang = "en-PK"
    recognition.interimResults = false

    recognition.onresult = event => {
      const spoken = event.results[0]?.[0]?.transcript?.trim()
      if (spoken) setLocation(spoken)
    }
    recognition.onerror = () => {
      setNotice("Microphone unavailable or permission denied.")
    }
    recognition.onend = () => setListening(false)

    try {
      setNotice("")
      setListening(true)
      recognition.start()
    } catch {
      setListening(false)
      setNotice("Unable to start voice search.")
    }
  }

  return (
    <div className="pv-mobile-home min-w-0 bg-white pb-6 text-[#0B1F3A] md:hidden">
      <section className="px-4 pb-5 pt-5" aria-label="Browse properties">
        <h1 className="text-[23px] font-extrabold tracking-tight">
          Browse by Purpose
        </h1>

        

        <div className="relative mt-3 flex items-stretch gap-2">
          <div className="relative flex min-w-0 flex-1 items-center rounded-2xl border border-[#E0E6EE] bg-white shadow-[0_4px_15px_rgba(15,35,65,.07)]">
            <MapPin size={19} className="ml-3 shrink-0 text-[#C99A2A]" />
            <input
              type="search"
              value={location}
              aria-label="Search city, location or society"
              placeholder="City, Location, or Society Name"
              onChange={e => {
                setLocation(e.target.value)
                setSuggestionsOpen(true)
              }}
              onFocus={() => setSuggestionsOpen(true)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); setSuggestionsOpen(false); performSearch() }
                if (e.key === "Escape") setSuggestionsOpen(false)
              }}
              className="h-14 min-w-0 flex-1 bg-transparent px-2 text-base text-[#0B1F3A] outline-none placeholder:text-[#87909D]"
            />
            <button
              type="button"
              aria-label="Search by voice"
              onClick={startVoice}
              disabled={listening}
              className="mr-1 flex size-11 shrink-0 items-center justify-center rounded-xl text-[#102B4D] transition hover:bg-[#F2F5F9] disabled:opacity-50"
            >
              <Mic size={19}/>
            </button>
          </div>

          <button
            type="button"
            aria-label="Search properties"
            onClick={performSearch}
            className="flex w-14 shrink-0 items-center justify-center rounded-xl bg-[#102B4D] text-white transition-all duration-200 hover:bg-[#19446D] active:scale-95"
          >
            <Search size={21}/>
          </button>

          {suggestionsOpen && suggestions.length > 0 && (
            <div
              role="listbox"
              className="absolute left-0 right-[64px] top-[calc(100%+5px)] z-40 max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
            >
              {suggestions.map(item => (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={location === item}
                  onClick={() => {
                    setLocation(item)
                    setSuggestionsOpen(false)
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-xs hover:bg-[#F4F0E7]"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative mt-3">
          <button
            type="button"
            aria-expanded={cityOpen}
            onClick={() => setCityOpen(!cityOpen)}
            className="flex items-center gap-2 text-[12px] font-medium text-[#52627A]"
          >
            <MapPin size={13} className="text-[#C99A2A]"/>
            {city || "All Cities"}
            <ChevronDown size={14}/>
          </button>

          {cityOpen && (
            <div className="absolute left-0 top-7 z-40 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
              {["", ...cities].map(value => (
                <button
                  type="button"
                  key={value || "all"}
                  onClick={() => {
                    setCity(value)
                    setCityOpen(false)
                  }}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#F4F0E7]"
                >
                  {value || "All Cities"}
                </button>
              ))}
            </div>
          )}
        </div>

        {notice && (
          <p role="status" className="mt-2 text-xs text-[#A45D18]">
            {notice}
          </p>
        )}
      </section>

      <section className="px-4 pb-5" aria-labelledby="pv-mobile-categories">
        <h2 id="pv-mobile-categories" className="mb-4 text-[21px] font-bold">
          Browse Properties
        </h2>

        <div className="grid grid-cols-3 gap-2.5">
          {propertyCategories.map(item => {
            return (
              <Link
                key={item.title}
                href={categoryUrl(item.type, item.subtype)} prefetch={false}
                className="group flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#E8EDF2] bg-white px-1 py-3 text-center shadow-[0_3px_11px_rgba(15,35,65,.07)] transition-all duration-200 hover:border-[#D5A52A] hover:bg-[#FFF9E9] active:scale-[.97]"
              >
                <span className="flex h-11 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <PropertyIcon type={item.desktopIcon} />
                </span>
                <span className="text-[11px] font-semibold">
                  {item.title}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="bg-[#F7F8FA] px-4 py-6" aria-labelledby="pv-mobile-services">
        <h2 id="pv-mobile-services" className="mb-4 text-[21px] font-bold">
          Our Services
        </h2>

        <div className="grid grid-cols-3 gap-2.5">
          {services.map((item, index) => {
            const iconType = item.icon
            return (
              <Link
                key={item.title}
                href={item.href} prefetch={false}
                className={
                  "group flex min-h-[112px] flex-col justify-between rounded-2xl bg-white p-3 shadow-[0_3px_12px_rgba(15,35,65,.06)] transition-all duration-200 hover:bg-[#FFF8E8] active:scale-[.98] " +
                  (index === 0 ? "col-span-2" : "")
                }
              >
                <span className="text-[12px] font-semibold leading-5">
                  {item.title}
                </span>
                {item.title === "Short Stay" ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 36 36"
                    fill="none"
                    className="size-9 self-end transition-transform duration-200 group-hover:scale-110"
                  >
                    <path d="M4 7V29M32 17V29M4 25H32" stroke="#102B4D" strokeWidth="2.5" strokeLinecap="round" />
                    <rect x="5" y="15" width="27" height="10" rx="2" fill="#102B4D" />
                    <rect x="7" y="10" width="10" height="7" rx="2" fill="#D5A52A" />
                    <rect x="19" y="10" width="11" height="7" rx="2" fill="#D5A52A" />
                    <path d="M5 20H32" stroke="#D5A52A" strokeWidth="2" />
                  </svg>
                ) : (
                  <ToolIcon
                    type={iconType}
                    className="size-9 self-end transition-transform duration-200 group-hover:scale-110"
                  />
                )}
              </Link>
            )
          })}
        </div>
      </section>

      <section className="px-4 py-6" aria-labelledby="pv-mobile-new-properties">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="pv-mobile-new-properties" className="text-[20px] font-bold">
            New Properties
          </h2>
          <Link
            href="/portal/properties/latest" prefetch={false}
            className="flex shrink-0 items-center gap-1 text-xs font-bold text-[#B48619]"
          >
            View All <ArrowRight size={15}/>
          </Link>
        </div>

        {!loaded && (
          <p className="text-sm text-slate-500">Loading properties...</p>
        )}

        {loaded && listingError && (
          <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            Property listings could not be loaded. Please try again later.
          </p>
        )}

        {loaded && !listingError && listings.length === 0 && (
          <p className="text-sm text-slate-500">
            No approved properties available right now.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {!listingError && listings.slice(0, 4).map(item => (
            <Link
              key={item.id}
              href={"/portal/properties/" + encodeURIComponent(item.slug)} prefetch={false}
              className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-colors hover:border-[#D5A52A]"
            >
              {item.image ? (
                <div className="relative h-28 overflow-hidden bg-slate-100">
                  {/* PV_MOBILE_SPEED_A1 */}
                  {/^https:\/\/firebasestorage\.googleapis\.com\//i.test(item.image) ? (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 767px) 50vw, 384px"
                      quality={70}
                      loading="lazy"
                      className="object-cover"
                    />
                  ) : (
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                </div>
              ) : (
                <div className="flex h-28 items-center justify-center bg-[#EDF2F7]">
                  <House size={32} className="text-[#9AA8BA]"/>
                </div>
              )}
              <div className="p-2.5">
                <p className="line-clamp-2 text-xs font-semibold leading-5">
                  {item.title}
                </p>
                <p className="mt-1 truncate text-[11px] text-[#6B7789]">
                  {item.city}
                </p>
                {item.price !== null && (
                  <p className="mt-2 text-xs font-bold text-[#B48619]">
                    PKR {item.price.toLocaleString("en-PK")}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}