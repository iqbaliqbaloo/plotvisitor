"use client"

import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import MobileSafeSelect from "@/components/shared/MobileSafeSelect"
import SavedSearchControl from "./SavedSearchControl"
import { useRouter, useSearchParams } from "next/navigation"
import { propertySubtypes } from "@/lib/property-taxonomy"

import {
  useEffect,
  useMemo,
  useState,
} from "react"
import { ChevronDown, SlidersHorizontal, MapPin, Search } from "lucide-react"

import {
  defaultAdvancedFilters,
  matchesPropertyFilter,
  sortOptions,
  type AdvancedFilters,
  type PropertyFilter,
} from "@/lib/data/properties"

import {
  type FirebaseProperty,
  watchApprovedProperties,
} from "@/lib/firebase/properties"

import {
  firebasePropertyToUiProperty,
} from "@/lib/firebase/property-ui"

import {
  minCountFromOption,
  sortProperties,
} from "@/lib/property-utils"

import { cn } from "@/lib/utils"

import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet"

import FilterDropdown from "@/components/shared/FilterDropdown"

import DynamicAdvancedFiltersDrawer from "@/components/portal/properties/DynamicAdvancedFiltersDrawer"
import {
  emptyExtraFilters,
  matchesExtraFilters,
  type ExtraSearchFilters,
} from "@/lib/property-search-extra"

import PropertyCard from "@/components/portal/PropertyCard"
import VoiceSearchButton from "@/components/shared/VoiceSearchButton"



import ViewToggle from "@/components/portal/ViewToggle"
import PropertyResultsMap from "@/components/portal/properties/PropertyResultsMap"

const SearchClient = () => {
  // PLOT_VISITOR_DYNAMIC_ADVANCED_V1
  const [extra, setExtra] = useState<ExtraSearchFilters>(emptyExtraFilters)
  const searchParams = useSearchParams()
  const homepageMode = (searchParams.get("mode") ?? "").toLowerCase()
  const requestedPurpose = (searchParams.get("purpose") ?? "").toLowerCase()
  const requestedCategory = (
    searchParams.get("propertyType") ??
    (homepageMode === "commercial" ? "Commercial" : "")
  ).trim().toLowerCase()
  const requestedSubtype = (searchParams.get("propertySubtype") ?? "").trim().toLowerCase()
  const query = searchParams.get("q") ?? ""

  const city = searchParams.get("city") || null

  const quickFilter: PropertyFilter =
    homepageMode === "buy" || requestedPurpose === "sale"
      ? "Sale"
      : homepageMode === "rent" || requestedPurpose === "rent"
        ? "Rent"
        : "All"

  const [
    applied,
    setApplied,
  ] =
    useState<AdvancedFilters>(
      defaultAdvancedFilters
    )

  const [
    drawerOpen,
    setDrawerOpen,
  ] =
    useState(false)

  const [
    drawerKey,
    setDrawerKey,
  ] =
    useState(0)

  const [
    viewMode,
    setViewMode,
  ] =
    useState<
      "grid" | "list"
    >("grid")

  const [visibleCount, setVisibleCount] = useState(24)

  useEffect(() => {
    setVisibleCount(24)
  }, [
    homepageMode, requestedPurpose, requestedCategory,
    requestedSubtype, query, city, applied, extra
  ])

  const [showMap, setShowMap] = useState(() => searchParams.get("view") === "map")

  const [
    firebaseProperties,
    setFirebaseProperties,
  ] =
    useState<
      FirebaseProperty[]
    >([])

  const [
    loading,
    setLoading,
  ] =
    useState(true)

  const [
    error,
    setError,
  ] =
    useState("")

  useEffect(() => {
    const unsubscribe =
      watchApprovedProperties(
        (items) => {
          setFirebaseProperties(
            items
          )

          setLoading(false)
          setError("")
        },

        (
          firebaseError
        ) => {
          console.error(
            "Unable to load search properties:",
            firebaseError
          )

          setError(
            "Unable to load properties right now."
          )

          setLoading(false)
        }
      )

    return unsubscribe
  }, [])

  const properties =
    useMemo(
      () =>
        firebaseProperties.map(
          firebasePropertyToUiProperty
        ),

      [
        firebaseProperties,
      ]
    )

  const results =
    useMemo(() => {
      const filtered =
        properties.filter((property, index) => {
          const source = firebaseProperties[index]

          if (!source || !matchesExtraFilters(source, property, extra)) {
            return false
          }

          if (
            requestedCategory &&
            String(source.propertyType || source.type || "").trim().toLowerCase() !== requestedCategory
          ) return false

          if (
            requestedSubtype &&
            String(source?.propertySubtype ?? "").trim().toLowerCase() !== requestedSubtype
          ) return false
            if (homepageMode === "commercial") {
              const isCommercial =
                /commercial|shop|office|warehouse|showroom|plaza|factory|industrial|retail|business/i.test(
                  property.type
                )

              if (!isCommercial) return false
            }

            if (query.trim()) {
              const locationText =
                `${property.location} ${property.city}`.toLowerCase()

              const cityWords = (city ?? "")
                .toLowerCase()
                .split(/\s+/)
                .filter(Boolean)

              const geographicWords = new Set([
                ...cityWords,
                "pakistan",
                "punjab",
                "sindh",
                "balochistan",
                "khyber",
                "pakhtunkhwa",
                "capital",
                "territory",
                "province",
              ])

              const words = query
                .toLowerCase()
                .split(/[\s,]+/)
                .filter(Boolean)
                .filter((word) => !geographicWords.has(word))

              if (!words.every((word) => locationText.includes(word))) {
                return false
              }
            }

            if (
              city &&
              property.city.trim().toLowerCase() !== city.trim().toLowerCase()
            ) {
              return false
            }

            if (
              !matchesPropertyFilter(
                property,
                quickFilter
              )
            ) {
              return false
            }

            if (
              applied.listingType !==
              "All"
            ) {
              const purpose =
                applied.listingType ===
                "Buy"
                  ? "Sale"
                  : "Rent"

              if (
                property.purpose !==
                purpose
              ) {
                return false
              }
            }

            if (
              applied
                .propertyTypes
                .length >
                0 &&
              !applied.propertyTypes.includes(
                property.type
              )
            ) {
              return false
            }

            if (
              property.bedrooms <
              minCountFromOption(
                applied.minBedrooms
              )
            ) {
              return false
            }

            if (
              property.bathrooms <
              minCountFromOption(
                applied.minBathrooms
              )
            ) {
              return false
            }

            if (
              property.priceLacs >
              applied.maxPriceCrore *
                100
            ) {
              return false
            }

            if (
              applied.featuredOnly &&
              !property.featured
            ) {
              return false
            }

            if (applied.conditions.length > 0 && !applied.conditions.includes(property.condition)) {
              return false
            }

            if (applied.furnishing.length > 0 && !applied.furnishing.includes(property.furnished)) {
              return false
            }

            return true
          }
        )

      return sortProperties(
        filtered,
        applied.sortBy
      )
    }, [
      properties,
      query,
      city,
      quickFilter,
      applied,
      homepageMode,
      requestedCategory,
      requestedSubtype,
      firebaseProperties,
      extra,
    ])

  // PLOT_VISITOR_UNIFIED_RESULTS_V2
  const router = useRouter()

  const categories = Object.keys(propertySubtypes) as Array<
    keyof typeof propertySubtypes
  >

  const selectedCategory =
    categories.find(
      (item) => item.toLowerCase() === requestedCategory
    ) ?? ""

  const subtypeOptions = selectedCategory
    ? propertySubtypes[selectedCategory].filter(
        (item) =>
          quickFilter === "Sale"
            ? item !== "Rental Apartment Room"
            : quickFilter === "Rent"
              ? item !== "Plot File"
              : true
      )
    : []

  const selectedSubtype =
    subtypeOptions.find(
      (item) => item.toLowerCase() === requestedSubtype
    ) ?? ""

  const updateCategory = (category: string, subtype = "") => {
    setExtra(emptyExtraFilters)
    setApplied(defaultAdvancedFilters)
    const params = new URLSearchParams(searchParams.toString())

    if (category) params.set("propertyType", category)
    else params.delete("propertyType")

    if (subtype) params.set("propertySubtype", subtype)
    else params.delete("propertySubtype")

    if (params.get("mode") === "commercial") {
      params.delete("mode")
    }

    const url = params.toString()

    router.push(
      `/portal/properties/search${url ? `?${url}` : ""}`
    )
  }

  const changeMobilePurpose = (next: string) => {

    const params = new URLSearchParams(searchParams.toString())

    if (next === "All") { params.delete("mode"); params.delete("purpose"); if(homepageMode === "commercial") { params.delete("propertyType"); params.delete("propertySubtype"); } } else if (next === "Commercial") {
      params.set("mode", "commercial")
      params.delete("purpose")
      params.set("propertyType", "Commercial")
      params.delete("propertySubtype")
    } else {
      params.set("mode", next.toLowerCase())
      params.set("purpose", next === "Buy" ? "Sale" : "Rent")
      if (homepageMode === "commercial") {
        params.delete("propertyType")
        params.delete("propertySubtype")
      }
    }
    router.push(`/portal/properties/search?${params.toString()}`)
  
  }


  const cityOptions = useMemo(() => {
    const names = new Map<string, string>()

    for (const name of [
      "Lahore", "Karachi", "Islamabad",
      "Rawalpindi", "Gujranwala", "Multan",
      "Faisalabad", "Peshawar", "Quetta"
    ]) {
      names.set(name.toLowerCase(), name)
    }

    for (const property of firebaseProperties) {
      const name = property.city?.trim()
      if (name && !names.has(name.toLowerCase())) {
        names.set(name.toLowerCase(), name)
      }
    }

    return Array.from(names.values()).sort(
      (a, b) => a.localeCompare(b)
    )
  }, [firebaseProperties])


  // PV_HOMEPAGE_SEARCH_STYLE_V3
  const [mobileArea, setMobileArea] = useState(query)
  const [mobileCity, setMobileCity] = useState(city || "")
  const [mobileCityOpen, setMobileCityOpen] = useState(false)
  const [mobileCityText, setMobileCityText] = useState("")

  useEffect(() => {
    setMobileArea(query)
    setMobileCity(city || "")
    setMobileCityOpen(false)
  }, [query, city])

  const submitMobileSearch = (
    nextCity = mobileCity,
    nextArea = mobileArea
  ) => {
    const params = new URLSearchParams(searchParams.toString())

    if (nextCity.trim()) params.set("city", nextCity.trim())
    else params.delete("city")

    if (nextArea.trim()) params.set("q", nextArea.trim())
    else params.delete("q")

    setMobileCityOpen(false)

    router.push(`/portal/properties/search?${params.toString()}`)
  }

  const chooseMobileCity = (value: string) => {
    setMobileCity(value)
    setMobileCityOpen(false)
    setMobileCityText("")
    submitMobileSearch(value)
  }

  // Keep the current search and display its empty state.
  return (
    <div className="pv-mobile-property-search pv-tool-ui pv-standard mx-auto flex w-full flex-col gap-4">
    <PropertyToolHeader backHref="/" backLabel="Back to Home"
        title="Smart Property Search"
        description="Find approved properties using location, category and advanced filters."
    />
      <section className="pv-search-main-card relative PV_COMPACT_CARD_V2 rounded-2xl border border-slate-200 bg-white px-3 py-2 sm:px-4 sm:py-2">
      {/* PV_COMPACT_SAVED_SEARCH_V1 */}
      <div className="pv-search-save-controls mb-2 flex justify-end lg:absolute lg:right-4 lg:top-3 lg:mb-0">
        <SavedSearchControl />
      </div>

        <p className="text-xs font-bold uppercase tracking-widest text-[#B58A2A]">
          Property Results
        </p>

        <h1 className="mt-1 text-lg font-bold text-[#102B4D] sm:text-lg">
          {selectedSubtype || selectedCategory || "Properties"}
          {quickFilter === "Sale"
            ? " for Sale"
            : quickFilter === "Rent"
              ? " for Rent"
              : ""}
          {city ? ` in ${city}` : ""}
        </h1>

        {/* PV_EDITABLE_FIELDS_V3 PV_MOBILE_VOICE_SEARCH_V1 */}
        <div className="pv-search-primary-fields mt-3 grid gap-3 sm:mt-1 sm:grid-cols-2 sm:gap-2 lg:grid-cols-3">

          <div className="pv-search-purpose-tabs" role="group" aria-label="Property purpose">
            {["All", "Buy", "Rent", "Commercial"].map(mode => {
              const currentMode = homepageMode === "commercial"
                ? "Commercial"
                : quickFilter === "Rent"
                  ? "Rent"
                  : quickFilter === "Sale"
                    ? "Buy"
                    : "All"

              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={currentMode === mode}
                  onClick={() => changeMobilePurpose(mode)}
                >
                  {mode}
                </button>
              )
            })}
          </div>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Purpose / Search Mode
            </span>
            <MobileSafeSelect
  aria-label="Selected purpose"
  value={homepageMode === "commercial" ? "Commercial" : quickFilter === "Rent" ? "Rent" : quickFilter === "Sale" ? "Buy" : "All"}
  onChange={(e) => {
    const params = new URLSearchParams(searchParams.toString())
    const next = e.target.value
    if (next === "All") { params.delete("mode"); params.delete("purpose"); if(homepageMode === "commercial") { params.delete("propertyType"); params.delete("propertySubtype"); } } else if (next === "Commercial") {
      params.set("mode", "commercial")
      params.delete("purpose")
      params.set("propertyType", "Commercial")
      params.delete("propertySubtype")
    } else {
      params.set("mode", next.toLowerCase())
      params.set("purpose", next === "Buy" ? "Sale" : "Rent")
      if (homepageMode === "commercial") {
        params.delete("propertyType")
        params.delete("propertySubtype")
      }
    }
    router.push(`/portal/properties/search?${params.toString()}`)
  }}
  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#102B4D] sm:h-12"
>
  <option value="All">All Properties</option><option value="Buy">Buy</option>
  <option value="Rent">Rent</option>
  <option value="Commercial">Commercial</option>
</MobileSafeSelect>
          </label>

          
<div className="col-span-full min-w-0 md:hidden">

  <div className="relative flex w-full items-stretch gap-2">

    <div className="relative flex min-w-0 flex-1 items-center rounded-2xl border border-[#E0E6EE] bg-white shadow-[0_4px_15px_rgba(15,35,65,.07)]">

      <MapPin size={19} className="ml-3 shrink-0 text-[#C99A2A]" />

      <input
        type="search"
        aria-label="Search area or location"
        placeholder="Area, Location or Society"
        value={mobileArea}
        onChange={e => setMobileArea(e.target.value)}
        onKeyDown={e => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submitMobileSearch()
          }
        }}
        className="h-12 min-w-0 flex-1 bg-transparent px-2 text-sm text-[#0B1F3A] outline-none placeholder:text-[#87909D]"
      />

      <div className="mr-1 flex shrink-0 items-center">
        <VoiceSearchButton onTranscript={text => {
          setMobileArea(text)
          submitMobileSearch(mobileCity, text)
        }} />
      </div>

    </div>

    <button
      type="button"
      aria-label="Search properties"
      onClick={() => submitMobileSearch()}
      className="flex w-12 shrink-0 items-center justify-center rounded-xl bg-[#102B4D] text-white transition-all hover:bg-[#19446D] active:scale-95"
    >
      <Search size={21} />
    </button>

  </div>

  <div
    className="relative mt-2"
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node)) {
        setMobileCityOpen(false)
      }
    }}
    onKeyDown={event => {
      if (event.key === "Escape") setMobileCityOpen(false)
    }}
  >
    <button
      type="button"
      aria-expanded={mobileCityOpen}
      onClick={() => {
        setMobileCityText("")
        setMobileCityOpen(value => !value)
      }}
      className="flex min-h-8 items-center gap-2 text-[12px] font-medium text-[#52627A]"
    >
      <MapPin size={13} className="text-[#C99A2A]" />
      {mobileCity || "All Cities"}
      <ChevronDown size={14} />
    </button>

    {mobileCityOpen && (
      <div className="absolute left-0 top-full z-[100] w-48 max-w-full rounded-xl border border-slate-200 bg-white p-1 shadow-xl">

        <input
          aria-label="Type city name"
          placeholder="Search city..."
          value={mobileCityText}
          onChange={e => setMobileCityText(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault()
              chooseMobileCity(mobileCityText.trim())
            }
          }}
          className="mb-1 h-10 w-full rounded-lg border border-slate-200 px-2 text-sm text-[#102B4D] outline-none focus:border-[#D5A52A]"
        />

        <div className="max-h-52 overflow-y-auto overscroll-contain">

          <button
            type="button"
            onClick={() => chooseMobileCity("")}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7]"
          >
            All Cities
          </button>

          {cityOptions.filter(name =>
            name.toLowerCase().includes(
              mobileCityText.trim().toLowerCase()
            )
          ).map(name => (
            <button
              key={name}
              type="button"
              onClick={() => chooseMobileCity(name)}
              className={
                "block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7] " +
                (mobileCity === name ? "bg-[#F4F0E7]" : "")
              }
            >
              {name}
            </button>
          ))}

          {mobileCityText.trim() &&
            !cityOptions.some(name =>
              name.toLowerCase() === mobileCityText.trim().toLowerCase()
            ) && (
              <button
                type="button"
                onClick={() => chooseMobileCity(mobileCityText.trim())}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-[#102B4D] hover:bg-[#F4F0E7]"
              >
                Search "{mobileCityText.trim()}"
              </button>
          )}

        </div>
      </div>
    )}
  </div>

</div>
<label className="!hidden md:!flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Selected City
            </span>
            <input
  aria-label="Selected city"
  key={searchParams.toString()}
  defaultValue={city || ""}
  placeholder="All Cities"
  onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur() }}
  onBlur={(e) => {
    const next = e.target.value.trim()
    if (next === (city || "")) return
    const params = new URLSearchParams(searchParams.toString())
    if (next) params.set("city", next)
    else params.delete("city")
    params.delete("q")
    router.push(`/portal/properties/search?${params.toString()}`)
  }}
  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#102B4D] sm:h-12 focus:border-[#D3A521] focus:outline-none focus:ring-2 focus:ring-amber-100"

  list="pv-property-city-options"
/>
<datalist id="pv-property-city-options">
  {cityOptions.map(name => (
    <option key={name} value={name} />
  ))}
</datalist>
          </label>

          <label className="!hidden md:!flex min-w-0 flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Selected Area / Location
            </span>
            <input
  aria-label="Selected area or location"
  key={searchParams.toString()}
  defaultValue={query}
  placeholder="All Areas"
  onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur() }}
  onBlur={(e) => {
    const next = e.target.value.trim()
    if (next === query) return
    const params = new URLSearchParams(searchParams.toString())
    if (next) params.set("q", next)
    else params.delete("q")
    router.push(`/portal/properties/search?${params.toString()}`)
  }}
  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#102B4D] sm:h-12 focus:border-[#D3A521] focus:outline-none focus:ring-2 focus:ring-amber-100"
/>
          <VoiceSearchButton onTranscript={(text) => {
              const params = new URLSearchParams(searchParams.toString())
              if (text.trim()) params.set("q", text.trim())
              else params.delete("q")
              router.push(`/portal/properties/search?${params.toString()}`)
            }} />

          <button
            type="button"
            className="pv-mobile-search-submit"
            aria-label="Search properties"
            onClick={() => {
              const input = document.querySelector<HTMLInputElement>(
                'input[aria-label="Selected area or location"]'
              )
              const cityInput = document.querySelector<HTMLInputElement>(
                'input[aria-label="Selected city"]'
              )
              const params = new URLSearchParams(searchParams.toString())

              const nextCity = cityInput?.value.trim() ?? city ?? ""
              const nextQuery = input?.value.trim() ?? query

              if (nextCity) params.set("city", nextCity)
              else params.delete("city")

              if (nextQuery) params.set("q", nextQuery)
              else params.delete("q")

              router.push(`/portal/properties/search?${params.toString()}`)
            }}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" strokeLinecap="round" />
            </svg>
          </button>

          </label>
        </div>
<div className="pv-search-category-fields mt-1 grid gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-semibold text-[#102B4D]">
            Category
            <MobileSafeSelect
              value={selectedCategory}
              onChange={(event) =>
                updateCategory(event.target.value)
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 font-normal"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </MobileSafeSelect>
          </label>

          <label className="flex flex-col gap-1 text-sm font-semibold text-[#102B4D]">
            Subcategory
            <MobileSafeSelect
              value={selectedSubtype}
              disabled={!selectedCategory}
              onChange={(event) =>
                updateCategory(
                  selectedCategory,
                  event.target.value
                )
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 font-normal disabled:bg-slate-50"
            >
              <option value="">All Subcategories</option>
              {subtypeOptions.map((subtype) => (
                <option key={subtype} value={subtype}>
                  {subtype}
                </option>
              ))}
            </MobileSafeSelect>
          </label>
        </div>
      </section>

      

      

      <button
        type="button"
        onClick={() => {
          setDrawerOpen(
            true
          )

          setDrawerKey(
            (key) =>
              key + 1
          )
        }}
        className="pv-search-advanced-button flex w-full items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-gold"
      >
        <SlidersHorizontal className="size-4" />

        Advanced Filters

        <ChevronDown className="ml-auto size-4 text-muted-foreground" />
      </button>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          Loading properties...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <>
          <div className="pv-search-results-toolbar flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-muted-foreground">
              {results.length}{" "}
              {results.length ===
              1
                ? "Property"
                : "Properties"}{" "}
              Found
            </span>

            <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
              <ViewToggle
                value={
                  viewMode
                }
                onChange={
                  setViewMode
                }
              />

              <button type="button" onClick={() => setShowMap((value) => !value)} className="rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:border-gold">
                {showMap ? "Show cards" : "Map view"}
              </button>

              <FilterDropdown
                options={[
                  ...sortOptions,
                ]}
                value={
                  applied.sortBy
                }
                onChange={(
                  value
                ) =>
                  setApplied(
                    (
                      prev
                    ) => ({
                      ...prev,

                      sortBy:
                        value as AdvancedFilters["sortBy"],
                    })
                  )
                }
                ariaLabel="Sort results"
              />
            </div>
          </div>

          {results.length >
          0 ? (
            showMap ? (
              <PropertyResultsMap properties={results} />
            ) : (
            <div
              className={cn(
                "grid min-w-0 gap-3 sm:gap-5",

                viewMode ===
                  "grid"
                  ? "grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1"
              )}
            >
              {results.slice(0, visibleCount).map(
                (
                  property
                ) => (
                  <PropertyCard
                    key={
                      property.propertyId ||
                      property.slug
                    }
                    property={
                      property
                    }
                    viewMode={
                      viewMode
                    }
                  />
                )
              )}
              <ListingScrollTrigger
                hasMore={visibleCount < results.length}
                onLoadMore={() => setVisibleCount(count => count + 24)}
              />
            </div>
            )
          ) : (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No properties match your search.
            </p>
          )}
        </>
      )}

      <Sheet
        open={
          drawerOpen
        }
        onOpenChange={
          setDrawerOpen
        }
      >
        <SheetContent
          side="bottom"
          className="PV_CENTER_SHEET_SAFE_V1 !fixed !inset-auto !left-1/2 !top-1/2 !bottom-auto !right-auto !w-[calc(100vw-24px)] !max-w-[900px] !max-h-[90dvh] !-translate-x-1/2 !-translate-y-1/2 overflow-hidden rounded-[24px] border border-slate-200 bg-white p-0 shadow-2xl data-[state=open]:slide-in-from-bottom-0 data-[state=closed]:slide-out-to-bottom-0 data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95"
        >
          <DynamicAdvancedFiltersDrawer
            key={drawerKey}
            applied={applied}
            extra={extra}
            category={selectedCategory}
            subtype={selectedSubtype}
            purpose={quickFilter}
            records={firebaseProperties}
            onApply={(next, nextExtra) => {
              setApplied(next)
              setExtra(nextExtra)
              setDrawerOpen(false)
            }}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default SearchClient













