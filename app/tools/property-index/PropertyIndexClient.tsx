"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calculator,
  Building2,
  MapPin,
  Info,
  Search,
  RotateCcw,
  Clock,
} from "lucide-react"

import PlannedToolIcon from "@/components/tools/PlannedToolIcon"

import {
  watchApprovedProperties,
  type FirebaseProperty,
} from "@/lib/firebase/properties"

import {
  prepareIndexListings,
  filterIndexListings,
  calculateIndexStats,
  calculatePricePerUnit,
  getCommunityStats,
  getUniqueIndexOptions,
  formatIndexPrice,
  normalizeText,
  MIN_INDEX_SAMPLE,
  type IndexPurpose,
  type IndexAreaUnit,
  type IndexFilters,
} from "@/lib/property-index"

const unitLabels: Record<IndexAreaUnit, string> = {
  sqft: "Square Feet",
  marla: "Marla",
  kanal: "Kanal",
}

const initialFilters: IndexFilters = {
  purpose: "sale",
}

const faqs = [
  {
    question: "What is the Plot Visitor Property Index?",
    answer: "The Property Index provides listing-based asking price insights using eligible approved properties available on Plot Visitor.",
  },
  {
    question: "How are property prices calculated?",
    answer: "Prices are calculated from eligible listings matching the selected location, property category, subtype, size and measurement unit.",
  },
  {
    question: "What is the median asking price?",
    answer: "The median is the middle price in an ordered sample. It is generally less affected by unusually high or low prices than the arithmetic average.",
  },
  {
    question: "Are these actual property transaction prices?",
    answer: "No. These are advertised asking prices and should not be interpreted as verified transaction prices or official property valuations.",
  },
  {
    question: "Why are some market statistics unavailable?",
    answer: "Statistics require comparable property selections and at least five eligible listings. Small samples are not presented as reliable market estimates.",
  },
  {
    question: "Why are historical charts unavailable?",
    answer: "Historical price analysis requires recorded prices from comparable properties across different periods. Current asking prices cannot reconstruct past market prices.",
  },
  {
    question: "How often is the current data updated?",
    answer: "Current listing information updates through the existing Firebase property subscription when changes are received.",
  },
  {
    question: "Why is the price per Marla not converted to square feet?",
    answer: "Marla measurement standards differ. We use the recorded area unit rather than assume an undocumented square-foot conversion.",
  },
]

const card =
  "rounded-2xl border border-[#E0E6EF] bg-white p-4 shadow-sm sm:p-6"

const field =
  "mt-2 min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-[#102B4D] outline-none focus:border-[#D5A52A] focus:ring-2 focus:ring-[#D5A52A]/20"

export default function PropertyIndexClient() {
  const [properties, setProperties] =
    useState<FirebaseProperty[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [asOf, setAsOf] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const [draft, setDraft] =
    useState<IndexFilters>({ ...initialFilters })

  const [filters, setFilters] =
    useState<IndexFilters>({ ...initialFilters })

  useEffect(() => {
    let stop: (() => void) | undefined

    try {
      stop = watchApprovedProperties(
        (items) => {
          setProperties(items)
          setNow(Date.now())
          setAsOf(Date.now())
          setLoading(false)
          setError("")
        },
        () => {
          setLoading(false)
          setError("Unable to load property data. Please refresh and try again.")
        }
      )
    } catch {
      setLoading(false)
      setError("Unable to connect to the property service.")
    }

    const timer = window.setInterval(
      () => setNow(Date.now()),
      60000
    )

    return () => {
      stop?.()
      window.clearInterval(timer)
    }
  }, [])

  const listings = useMemo(
    () => prepareIndexListings(properties, now),
    [properties, now]
  )

  const purposeListings = useMemo(
    () => filterIndexListings(listings, {
      purpose: draft.purpose,
    }),
    [listings, draft.purpose]
  )

  const cities = getUniqueIndexOptions(
    purposeListings.map(item => item.city)
  )

  const cityListings = purposeListings.filter(
    item => !draft.city ||
      normalizeText(item.city) === normalizeText(draft.city)
  )

  const locations = getUniqueIndexOptions(
    cityListings.map(item => item.location)
  )

  const locationListings = cityListings.filter(
    item => !draft.location ||
      normalizeText(item.location) === normalizeText(draft.location)
  )

  const categories = getUniqueIndexOptions(
    locationListings.map(item => item.category)
  )

  const categoryListings = locationListings.filter(
    item => !draft.category ||
      normalizeText(item.category) === normalizeText(draft.category)
  )

  const subtypes = getUniqueIndexOptions(
    categoryListings.map(item => item.subtype)
  )

  const subtypeListings = categoryListings.filter(
    item => !draft.subtype ||
      normalizeText(item.subtype) === normalizeText(draft.subtype)
  )

  const units = (["sqft", "marla", "kanal"] as const).filter(
    unit => subtypeListings.some(
      item => item.unit === unit && item.size !== null
    )
  )

  const sizes = [...new Set(
    subtypeListings
      .filter(item =>
        draft.unit &&
        item.unit === draft.unit &&
        item.size !== null
      )
      .map(item => item.size as number)
  )].sort((a, b) => a - b)

  const filtered = useMemo(
    () => filterIndexListings(listings, filters),
    [listings, filters]
  )

  const stats = calculateIndexStats(filtered)

  const comparable = Boolean(
    filters.city &&
    filters.category &&
    filters.subtype &&
    filters.unit &&
    filters.size !== undefined
  )

  const canShowPrices =
    comparable && stats.sufficient

  const rate = filters.unit
    ? calculatePricePerUnit(filtered, filters.unit)
    : null

  const communities = useMemo(() => {
    if (!comparable) return []

    return getCommunityStats(
      filterIndexListings(listings, {
        ...filters,
        location: undefined,
      })
    )
  }, [listings, filters, comparable])

  const eligibleCommunities = communities.filter(
    item => item.sufficient && item.median !== null
  )

  const maxCommunityPrice = Math.max(
    1,
    ...eligibleCommunities.map(item => item.median ?? 0)
  )

  function selectPurpose(purpose: IndexPurpose) {
    setDraft({ purpose })
    setFilters({ purpose })
  }

  function reset() {
    setDraft({ ...initialFilters })
    setFilters({ ...initialFilters })
  }

  function applyFilters() {
    setFilters({ ...draft })
  }

  const statistics = [
    {
      title: "Median Asking Price",
      value: stats.median,
      icon: BarChart3,
    },
    {
      title: "Average Asking Price",
      value: stats.average,
      icon: Calculator,
    },
    {
      title: "Lowest Asking Price",
      value: stats.minimum,
      icon: TrendingDown,
    },
    {
      title: "Highest Asking Price",
      value: stats.maximum,
      icon: TrendingUp,
    },
  ]

  return (
    <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] pb-24 text-[#102B4D]">

      {/* HERO AND FILTERS */}

      <section className="bg-[#102B4D] px-4 pb-16 pt-8 text-white sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-6xl">

          <PropertyToolHeader
    title="Property Index"
    description="Explore advertised property prices and compare similar properties across Pakistan."
/>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              applyFilters()
            }}
            className="mt-8 rounded-2xl bg-white p-4 text-[#102B4D] shadow-xl sm:p-7"
          >

            <div className="mx-auto grid max-w-xs grid-cols-2 rounded-xl bg-[#F1F5F9] p-1">
              {(["sale", "rent"] as const).map(purpose => (
                <button
                  key={purpose}
                  type="button"
                  aria-pressed={draft.purpose === purpose}
                  onClick={() => selectPurpose(purpose)}
                  className={`min-h-11 rounded-lg text-sm font-bold ${
                    draft.purpose === purpose
                      ? "bg-[#102B4D] text-white"
                      : "text-[#102B4D]"
                  }`}
                >
                  {purpose === "sale" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              <label className="text-sm font-semibold">
                City
                <select
                  className={field}
                  value={draft.city ?? ""}
                  onChange={event => setDraft({
                    purpose: draft.purpose,
                    city: event.target.value,
                  })}
                >
                  <option value="">Select City</option>
                  {cities.map(city => (
                    <option key={city}>{city}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Location
                <select
                  className={field}
                  disabled={!draft.city}
                  value={draft.location ?? ""}
                  onChange={event => setDraft({
                    purpose: draft.purpose,
                    city: draft.city,
                    location: event.target.value,
                  })}
                >
                  <option value="">All Locations</option>
                  {locations.map(location => (
                    <option key={location}>{location}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Property Category
                <select
                  className={field}
                  disabled={!draft.city}
                  value={draft.category ?? ""}
                  onChange={event => setDraft({
                    purpose: draft.purpose,
                    city: draft.city,
                    location: draft.location,
                    category: event.target.value,
                  })}
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Property Subcategory
                <select
                  className={field}
                  disabled={!draft.category}
                  value={draft.subtype ?? ""}
                  onChange={event => setDraft({
                    ...draft,
                    subtype: event.target.value,
                    unit: undefined,
                    size: undefined,
                  })}
                >
                  <option value="">Select Subcategory</option>
                  {subtypes.map(subtype => (
                    <option key={subtype}>{subtype}</option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Area Unit
                <select
                  className={field}
                  disabled={!draft.subtype}
                  value={draft.unit ?? ""}
                  onChange={event => setDraft({
                    ...draft,
                    unit: event.target.value
                      ? event.target.value as IndexAreaUnit
                      : undefined,
                    size: undefined,
                  })}
                >
                  <option value="">Select Unit</option>
                  {units.map(unit => (
                    <option key={unit} value={unit}>
                      {unitLabels[unit]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-semibold">
                Area Size
                <select
                  className={field}
                  disabled={!draft.unit}
                  value={draft.size ?? ""}
                  onChange={event => setDraft({
                    ...draft,
                    size: event.target.value
                      ? Number(event.target.value)
                      : undefined,
                  })}
                >
                  <option value="">Select Size</option>
                  {sizes.map(size => (
                    <option key={size} value={size}>
                      {size} {draft.unit ? unitLabels[draft.unit] : ""}
                    </option>
                  ))}
                </select>
              </label>

            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <button
                type="submit"
                disabled={loading || Boolean(error)}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D5A52A] px-5 font-bold text-[#102B4D] hover:bg-[#F2C75E] disabled:opacity-50"
              >
                <Search size={18} />
                View Property Index
              </button>

              <button
                type="button"
                onClick={reset}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-semibold hover:bg-slate-50"
              >
                <RotateCcw size={16} />
                Reset Filters
              </button>
            </div>

          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">

        {loading ? (
          <section role="status" className={card}>
            Loading approved property listings...
          </section>
        ) : error ? (
          <section role="alert" className={`${card} text-red-700`}>
            {error}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="ml-3 font-bold underline"
            >
              Refresh
            </button>
          </section>
        ) : (
          <>

            {/* MARKET OVERVIEW */}

            <section className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#B58A2A]">
                    Current Market Insights
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold sm:text-2xl">
                    Property Market Overview
                  </h2>
                </div>

                <div className="rounded-xl border border-[#E0E6EF] bg-[#F7F9FC] px-4 py-3">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Building2 size={15} />
                    Eligible Listings
                  </p>
                  <p className="mt-1 text-xl font-extrabold">
                    {stats.count.toLocaleString("en-PK")}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {[
                  filters.purpose === "sale" ? "For Sale" : "For Rent",
                  filters.city || "All Pakistan",
                  filters.location,
                  filters.category,
                  filters.subtype,
                  filters.size !== undefined && filters.unit
                    ? `${filters.size} ${unitLabels[filters.unit]}`
                    : "",
                ].filter(Boolean).join(" / ")}
              </p>

              {asOf !== null && (
                <p className="mt-2 text-xs text-slate-500">
                  Last listing update received:{" "}
                  {new Date(asOf).toLocaleString("en-PK", {
                    timeZone: "Asia/Karachi",
                  })}
                </p>
              )}

              {!comparable ? (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#E9D7AB] bg-[#FFF9E9] p-4 text-sm leading-6">
                  <Info className="mt-1 size-5 shrink-0" />
                  Select a city, category, subcategory, area unit and
                  size to compare similar properties.
                </div>
              ) : !stats.sufficient ? (
                <div className="mt-5 rounded-xl border border-[#E9D7AB] bg-[#FFF9E9] p-4 text-sm">
                  Insufficient market data. At least {MIN_INDEX_SAMPLE}
                  {" "}eligible comparable listings are required.
                  Currently available: {stats.count}.
                </div>
              ) : null}

              <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {statistics.map(item => (
                  <div
                    key={item.title}
                    className="min-w-0 rounded-xl border border-[#E0E6EF] bg-[#F7F9FC] p-4"
                  >
                    <item.icon
                      className="text-[#B58A2A]"
                      size={24}
                    />

                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      {item.title}
                    </p>

                    <p className="mt-2 break-words text-lg font-extrabold sm:text-xl">
                      {canShowPrices
                        ? formatIndexPrice(item.value)
                        : "Not available"}
                    </p>
                  </div>
                ))}
              </div>

              {rate && filters.unit && (
                <div className="mt-4 rounded-xl border border-[#E9D7AB] bg-[#FFF9E9] p-4">
                  <p className="text-sm font-semibold">
                    Median Asking Price per {unitLabels[filters.unit]}
                  </p>

                  <p className="mt-2 break-words text-2xl font-extrabold">
                    {canShowPrices && rate.sufficient
                      ? formatIndexPrice(rate.median)
                      : "Not available"}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {rate.count} eligible listings with matching
                    recorded measurement units.
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs leading-6 text-slate-500">
                These are descriptive statistics of Plot Visitor asking
                prices, not verified sales, official valuations or
                guaranteed market values. Recorded Marla and Kanal
                sizes may use different local measurement standards.
              </p>
            </section>

            {/* COMMUNITY COMPARISON */}

            <section className={card}>
              <h2 className="text-xl font-extrabold sm:text-2xl">
                Compare Property Values Across Communities
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Compare communities using the same selected property
                category, subtype, recorded size and area unit.
              </p>

              {!comparable || communities.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-7 text-center">
                  <MapPin className="mx-auto text-[#B58A2A]" size={30} />
                  <p className="mt-3 text-sm font-semibold">
                    No comparable community data available
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {communities.slice(0, 12).map(item => (
                    <article
                      key={`${item.city}::${item.location}`}
                      className="min-w-0 rounded-xl border border-[#E0E6EF] p-4"
                    >
                      <div className="flex items-start gap-2">
                        <MapPin
                          className="mt-1 shrink-0 text-[#B58A2A]"
                          size={17}
                        />

                        <div className="min-w-0">
                          <h3 className="break-words font-bold">
                            {item.location}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {item.city}
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-xs text-slate-500">
                        Median Asking Price
                      </p>

                      <p className="mt-2 break-words text-xl font-extrabold">
                        {item.sufficient
                          ? formatIndexPrice(item.median)
                          : "Insufficient data"}
                      </p>

                      {item.sufficient && item.median !== null && (
                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#D5A52A]"
                            style={{
                              width: `${item.median / maxCommunityPrice * 100}%`,
                            }}
                          />
                        </div>
                      )}

                      <p className="mt-3 text-xs text-slate-500">
                        {item.count} eligible listings
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>

          </>
        )}

        {/* HISTORICAL INDEX */}

        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Historical Property Price Index
          </h2>

          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-[#F7F9FC] px-4 py-10 text-center">
            <BarChart3
              className="mx-auto text-[#B58A2A]"
              size={48}
            />

            <h3 className="mt-4 text-lg font-bold">
              Insufficient Historical Data
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
              Historical charts require recorded comparable property
              prices from multiple periods. Current listing prices
              cannot establish historical growth or decline.
            </p>
          </div>
        </section>

        {/* MARKET MOVEMENTS */}

        <section>
          <h2 className="mb-4 text-xl font-extrabold sm:text-2xl">
            Property Market Performance
          </h2>

          <div className="grid gap-4 md:grid-cols-2">

            <div className={card}>
              <h3 className="flex items-center gap-3 text-lg font-bold">
                <TrendingUp className="text-green-700" size={25} />
                Top Gainers
              </h3>

              <div className="mt-5 rounded-xl bg-[#F7F9FC] p-6 text-center">
                <Clock className="mx-auto text-slate-400" size={26} />
                <p className="mt-3 text-sm font-semibold">
                  Historical records required
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Price increases will be displayed when comparable
                  historical market data is available.
                </p>
              </div>
            </div>

            <div className={card}>
              <h3 className="flex items-center gap-3 text-lg font-bold">
                <TrendingDown className="text-red-700" size={25} />
                Top Losers
              </h3>

              <div className="mt-5 rounded-xl bg-[#F7F9FC] p-6 text-center">
                <Clock className="mx-auto text-slate-400" size={26} />
                <p className="mt-3 text-sm font-semibold">
                  Historical records required
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Price decreases will be displayed when comparable
                  historical market data is available.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* FAQ */}

        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Frequently Asked Questions
          </h2>

          <div className="mt-5 space-y-3">
            {faqs.map(faq => (
              <details
                key={faq.question}
                className="rounded-xl border border-[#E0E6EF] p-4"
              >
                <summary className="cursor-pointer text-sm font-bold">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* RELATED TOOLS */}

        <section className="rounded-2xl bg-[#102B4D] p-6 text-white sm:p-8">
          <h2 className="text-xl font-extrabold">
            Explore More Property Insights
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-200">
            Explore listing activity, compare areas and discover
            available properties across Pakistan.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {[
              {
                title: "Property Trends",
                href: "/tools/property-trends",
              },
              {
                title: "Compare Areas",
                href: "/tools/property-trends/compare",
              },
              {
                title: "Area Unit Converter",
                href: "/tools/area-unit-converter",
              },
              {
                title: "All Property Tools",
                href: "/tools",
              },
            ].map(item => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#D5A52A] px-4 py-3 text-sm font-bold text-[#102B4D] hover:bg-[#F2C75E]"
              >
                {item.title}
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>

      </div>
    </main>
  )
}