"use client"

import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"

import MobileSafeSelect from "@/components/shared/MobileSafeSelect"
import { FormEvent, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Building2,
  ChevronDown,
  GitCompareArrows,
  Heart,
  House,
  Map,
  MapPin,
  Search,
  ShieldCheck,
  Store,
} from "lucide-react"

import { propertySubtypes } from "@/lib/property-taxonomy"
import PropertyCard from "@/components/portal/PropertyCard"
import VoiceSearchButton from "@/components/shared/VoiceSearchButton"
import {
  type FirebaseProperty,
  watchApprovedProperties,
} from "@/lib/firebase/properties"
import {
  firebasePropertyToUiProperty,
  firebaseTimestampToMillis,
} from "@/lib/firebase/property-ui"

type Purpose = "All" | "Sale" | "Rent"
type Category = "All" | "House" | "Apartment" | "Plot" | "Commercial"

const categories = [
  { value: "House", label: "House", icon: House },
  { value: "Apartment", label: "Apartment", icon: Building2 },
  { value: "Plot", label: "Plot", icon: Map },
  { value: "Commercial", label: "Commercial", icon: Store },
] as const

const decisionTools = [
  {
    title: "Compare Properties",
    description: "Compare property details",
    href: "/portal/properties/compare",
    icon: GitCompareArrows,
  },
  {
    title: "Saved Properties",
    description: "View your saved listings",
    href: "/portal/account/saved",
    icon: Heart,
  },
  {
    title: "Map Search",
    description: "Explore property locations",
    href: "/portal/properties/search?view=map",
    icon: MapPin,
  },
]

export default function PropertiesOverviewClient() {
  const router = useRouter()

  const [firebaseProperties, setFirebaseProperties] = useState<FirebaseProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [purpose, setPurpose] = useState<Purpose>("All")
  const [category, setCategory] = useState<Category>("All")
  const [subcategory, setSubcategory] = useState("")
  const [city, setCity] = useState("")
  const [query, setQuery] = useState("")
  const [visibleCount, setVisibleCount] = useState(24)

  // PV_OVERVIEW_COMPACT_SEARCH_V1
  const [cityOpen, setCityOpen] = useState(false)
  const [cityText, setCityText] = useState("")

  const chooseOverviewCity = (value: string) => {
    setCity(value.trim())
    setVisibleCount(24)
    setCityOpen(false)
    setCityText("")
  }


  useEffect(() => {
    return watchApprovedProperties(
      (properties) => {
        setFirebaseProperties(properties)
        setLoading(false)
        setError(false)
      },
      (err) => {
        console.error("Unable to load properties:", err)
        setLoading(false)
        setError(true)
      }
    )
  }, [])

  const cities = useMemo(
    () =>
      Array.from(
        new Set(
          firebaseProperties
            .map((property) => property.city?.trim())
            .filter((value): value is string => Boolean(value))
        )
      ).sort((a, b) => a.localeCompare(b)),
    [firebaseProperties]
  )

  const sortedProperties = useMemo(
    () =>
      [...firebaseProperties]
        .filter((property) =>
          !subcategory ||
          (typeof property.propertySubtype === "string" &&
            property.propertySubtype.trim().toLowerCase() ===
              subcategory.toLowerCase())
        )
        .sort(
          (a, b) =>
            firebaseTimestampToMillis(b.createdAt) -
            firebaseTimestampToMillis(a.createdAt)
        )
        .map(firebasePropertyToUiProperty),
    [firebaseProperties, subcategory]
  )

  const filteredProperties = useMemo(
    () =>
      sortedProperties.filter((property) => {
        if (purpose !== "All" && property.purpose !== purpose) return false
        if (category !== "All" && property.type !== category) return false
        if (city && property.city.toLowerCase() !== city.toLowerCase()) return false

        const text = query.trim().toLowerCase()
        if (!text) return true

        return [
          property.title,
          property.city,
          property.location,
          property.type,
        ]
          .join(" ")
          .toLowerCase()
          .includes(text)
      }),
    [sortedProperties, purpose, category, city, query]
  )

  const all = filteredProperties.slice(0, visibleCount)

  const searchHref = () => {
    const params = new URLSearchParams()

    if (purpose === "Sale") params.set("mode", "buy")
    if (purpose === "Rent") params.set("mode", "rent")
    if (city) params.set("city", city)
    if (query.trim()) params.set("q", query.trim())
    if (category !== "All") params.set("propertyType", category)
    if (subcategory) params.set("propertySubtype", subcategory)

    const value = params.toString()
    return `/portal/properties/search${value ? `?${value}` : ""}`
  }

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    router.push(searchHref())
  }

  const changePurpose = (value: Purpose) => {
    setPurpose(value)
    setVisibleCount(24)
  }

  const changeCategory = (value: Category) => {
    setCategory((previous) => previous === value ? "All" : value)
    setSubcategory("")
    setVisibleCount(24)
  }

  return (
    <main className="pv-standard mx-auto w-full max-w-7xl space-y-3 pb-6 sm:space-y-3">

      {/* PAGE HEADING */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#765810]">
            Plot Visitor / Properties
          </p>
          <h1 className="text-lg font-bold tracking-tight text-[#102B4D] sm:text-lg">
            Explore Properties
          </h1>
          <p className="mt-1 text-[11px] text-slate-500">
            Discover properties that match your needs.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600">
          <ShieldCheck className="size-4 text-[#B58A2A]" />
          Approved listings
        </div>
      </header>

      {/* PROPERTY SEARCH â€” PV_MOBILE_VOICE_SEARCH_V1 */}
      <section className="hidden rounded-lg border border-slate-200 bg-white p-2 shadow-sm sm:p-2 md:block">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
          <h2 className="text-xs font-bold text-[#102B4D]">
            Find a property
          </h2>

          <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
            {([
              ["All", "All"],
              ["Sale", "Buy"],
              ["Rent", "Rent"],
            ] as const).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => changePurpose(value)}
                aria-pressed={purpose === value}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition-all ${
                  purpose === value
                    ? "bg-[#102B4D] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-[#102B4D]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSearch} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_190px_auto] sm:gap-1">
          <label className="flex h-12 min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 transition-colors focus-within:border-[#B58A2A] focus-within:ring-0 sm:h-8 sm:rounded-lg sm:px-2">
            <Search className="size-4 shrink-0 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search property, city or area..."
              aria-label="Search properties"
              className="h-full min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none focus:!outline-none focus-visible:!outline-none focus:!ring-0 focus-visible:!ring-0 placeholder:text-slate-400"
            />
            <VoiceSearchButton onTranscript={(text) => setQuery(text)} />
          </label>

          <MobileSafeSelect
            value={city}
            onChange={(event) => {
              setCity(event.target.value)
              setVisibleCount(24)
            }}
            aria-label="Choose city"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none sm:h-8 sm:rounded-lg sm:px-2 transition-colors focus:!outline-none focus-visible:!outline-none focus:!ring-0 focus-visible:!ring-0 focus:border-[#B58A2A]"
          >
            <option value="">All Cities</option>
            {cities.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </MobileSafeSelect>

          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-1 rounded-xl bg-[#102B4D] px-3 text-sm font-semibold sm:h-8 sm:rounded-lg sm:px-2 sm:text-xs text-white transition-all hover:bg-[#173D68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58A2A]"
          >
            <Search className="size-4" />
            Search
          </button>
        </form>
      </section>

<section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:hidden">

  <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#F1F4F8] p-1">

    {([
      ["All", "All"],
      ["Sale", "Buy"],
      ["Rent", "Rent"],
      ["Commercial", "Commercial"],
    ] as const).map(([value, label]) => {

      const active = value === "Commercial"
        ? category === "Commercial"
        : category !== "Commercial" && purpose === value

      return (
        <button
          key={value}
          type="button"
          aria-pressed={active}
          onClick={() => {
            if (value === "Commercial") {
              changePurpose("All")
              setCategory("Commercial")
            } else {
              changePurpose(value)
              if (category === "Commercial") setCategory("All")
            }
            setSubcategory("")
            setVisibleCount(24)
          }}
          className={
            "min-h-9 rounded-lg px-1 text-[11px] font-semibold transition-colors " +
            (active
              ? "bg-[#102B4D] text-white shadow-sm"
              : "text-[#52627A] hover:bg-white")
          }
        >
          {label}
        </button>
      )
    })}

  </div>

  <form onSubmit={handleSearch} className="mt-2">

    <div className="flex w-full min-w-0 items-stretch gap-2">

      <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-[#E0E6EE] bg-white shadow-[0_4px_15px_rgba(15,35,65,.07)]">

        <MapPin size={19} className="ml-3 shrink-0 text-[#C99A2A]" />

        <input
          type="search"
          value={query}
          onChange={event => {
            setQuery(event.target.value)
            setVisibleCount(24)
          }}
          placeholder="Area, Location or Society"
          aria-label="Search property location"
          className="h-12 min-w-0 flex-1 bg-transparent px-2 text-sm text-[#102B4D] outline-none placeholder:text-[#87909D]"
        />

        <div className="mr-1 flex shrink-0 items-center">
          <VoiceSearchButton onTranscript={text => setQuery(text)} />
        </div>

      </div>

      <button
        type="submit"
        aria-label="Search properties"
        className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#102B4D] text-white transition-all hover:bg-[#19446D] active:scale-95"
      >
        <Search size={21} />
      </button>

    </div>

    <div
      className="relative mt-2"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setCityOpen(false)
        }
      }}
      onKeyDown={event => {
        if (event.key === "Escape") setCityOpen(false)
      }}
    >

      <button
        type="button"
        aria-expanded={cityOpen}
        onClick={() => {
          setCityText("")
          setCityOpen(value => !value)
        }}
        className="flex min-h-8 items-center gap-2 text-[12px] font-medium text-[#52627A]"
      >
        <MapPin size={13} className="text-[#C99A2A]" />
        {city || "All Cities"}
        <ChevronDown size={14} />
      </button>

      {cityOpen && (
        <div className="absolute left-0 top-full z-[100] w-48 max-w-full rounded-xl border border-slate-200 bg-white p-1 shadow-xl">

          <input
            aria-label="Type city name"
            placeholder="Search city..."
            value={cityText}
            onChange={event => setCityText(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault()
                chooseOverviewCity(cityText)
              }
            }}
            className="mb-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm text-[#102B4D] outline-none focus:border-[#D5A52A]"
          />

          <div className="max-h-52 overflow-y-auto overscroll-contain">

            <button
              type="button"
              onClick={() => chooseOverviewCity("")}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7]"
            >
              All Cities
            </button>

            {cities.filter(name =>
              name.toLowerCase().includes(cityText.trim().toLowerCase())
            ).map(name => (
              <button
                type="button"
                key={name}
                onClick={() => chooseOverviewCity(name)}
                className={
                  "block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7] " +
                  (city === name ? "bg-[#F4F0E7]" : "")
                }
              >
                {name}
              </button>
            ))}

            {cityText.trim() &&
              !cities.some(name =>
                name.toLowerCase() === cityText.trim().toLowerCase()
              ) && (
                <button
                  type="button"
                  onClick={() => chooseOverviewCity(cityText)}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7]"
                >
                  Search "{cityText.trim()}"
                </button>
              )}

          </div>
        </div>
      )}
    </div>
  </form>
</section>


      {/* PROPERTY CATEGORIES */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#102B4D]">
            Browse by Category
          </h2>
          <span className="text-xs text-slate-500">
            Select one
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
  {categories.map((item) => {
    const Icon = item.icon
    const active = category === item.value

    return (
      <button
        key={item.value}
        type="button"
        onClick={() => changeCategory(item.value)}
        aria-pressed={active}
        className={`flex w-[160px] min-h-9 items-center justify-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold transition-all duration-200 hover:border-[#B58A2A] hover:shadow-sm ${
          active
            ? "border-[#102B4D] bg-[#102B4D] text-white"
            : "border-slate-200 bg-white text-[#102B4D]"
        }`}
      >
        <Icon className={`size-4 shrink-0 ${
          active ? "text-[#E7BA48]" : "text-[#B58A2A]"
        }`} />
        <span>{item.label}</span>
      </button>
    )
  })}
</div>

{category !== "All" && (
  <div className="flex flex-wrap items-center gap-2 pt-1">
    {propertySubtypes[category]
      .filter((sub) =>
        !(purpose === "Sale" && sub === "Rental Apartment Room")
      )
      .map((sub) => (
        <button
          key={sub}
          type="button"
          aria-pressed={subcategory === sub}
          onClick={() => {
            setSubcategory((current) => current === sub ? "" : sub)
            setVisibleCount(24)
          }}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
            subcategory === sub
              ? "border-[#102B4D] bg-[#102B4D] text-white"
              : "border-slate-200 bg-white text-slate-600 hover:border-[#B58A2A] hover:text-[#102B4D]"
          }`}
        >
          {sub}
        </button>
      ))}
  </div>
)}
</section>


            {/* ALL LISTINGS */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#102B4D]">
              All Listings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse all available approved properties
            </p>
          </div>

          <Link
            href={searchHref()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102B4D] hover:text-[#B58A2A]"
          >
            View All <ArrowRight className="size-4" />
          </Link>
        </div>

        {loading && (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-slate-500">
            Loading properties...
          </p>
        )}

        {!loading && error && (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-red-600">
            Unable to load properties.
          </p>
        )}

        {!loading && !error && all.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {all.map((property) => (
                <PropertyCard
                  key={property.propertyId || property.slug}
                  property={property}
                  viewMode="grid"
                />
              ))}
            </div>

            <ListingScrollTrigger
              hasMore={visibleCount < filteredProperties.length}
              onLoadMore={() => setVisibleCount(count => count + 24)}
            />
          </>
        )}

        {!loading && !error && all.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No properties available for these selections.
          </p>
        )}
      </section>

      {/* PROPERTY DECISION TOOLS */}
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-[#102B4D]">
          Property Decision Tools
        </h2>

        <div className="grid gap-3 sm:grid-cols-3">
          {decisionTools.map((tool) => {
            const Icon = tool.icon

            return (
              <Link
                key={tool.title}
                href={tool.href}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#B58A2A] hover:shadow-md"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF7E4] transition-colors group-hover:bg-[#102B4D]">
                  <Icon className="size-5 text-[#B58A2A] group-hover:text-[#E7BA48]" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-[#102B4D]">
                    {tool.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {tool.description}
                  </p>
                </div>

                <ArrowRight className="size-4 shrink-0 text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-[#B58A2A]" />
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}







