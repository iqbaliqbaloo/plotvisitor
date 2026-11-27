"use client"

import { useMemo, useState } from "react"

import {
  defaultAdvancedFilters,
  sortOptions,
  type AdvancedFilters,
} from "@/lib/data/properties"

import type { FirebaseProperty } from "@/lib/firebase/properties"

import {
  detailValue,
  emptyExtraFilters,
  specificationFields,
  type ExtraSearchFilters,
} from "@/lib/property-search-extra"

type Props = {
  applied: AdvancedFilters
  extra: ExtraSearchFilters
  category: string
  subtype: string
  purpose: string
  records: FirebaseProperty[]
  onApply: (filters: AdvancedFilters, extra: ExtraSearchFilters) => void
}

const fieldClass =
  "h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#102B4D] outline-none focus:border-[#D3A521]"

const countOptions = ["Any", "1+", "2+", "3+", "4+", "5+", "6+"]

export default function DynamicAdvancedFiltersDrawer({
  applied,
  extra,
  category,
  subtype,
  purpose,
  records,
  onApply,
}: Props) {
  const [draft, setDraft] = useState<AdvancedFilters>({
    ...applied,
    listingType: "All",
    propertyTypes: [],
  })

  const [additional, setAdditional] = useState<ExtraSearchFilters>({
    ...extra,
    details: { ...extra.details },
  })

  const isHouse = category === "House"
  const isApartment = category === "Apartment"
  const isPlot = category === "Plot"
  const isCommercial = category === "Commercial"

  const residential = isHouse || isApartment
  const room = subtype === "Rental Apartment Room"
  const studio = subtype === "Studio Apartment"

  const showRooms = residential && !room && !studio
  const showBathrooms = residential && !room

  const allowedRecords = useMemo(
    () =>
      records.filter((record) => {
        const data = record as unknown as Record<string, unknown>
        const recordCategory = String(
          data.propertyType || data.type || ""
        )
        const recordSubtype = String(data.propertySubtype || "")
        const recordPurpose = String(data.purpose || "")

        if (category && recordCategory.toLowerCase() !== category.toLowerCase()) {
          return false
        }

        if (subtype && recordSubtype.toLowerCase() !== subtype.toLowerCase()) {
          return false
        }

        if (
          (purpose === "Sale" || purpose === "Rent") &&
          recordPurpose.toLowerCase() !== purpose.toLowerCase()
        ) {
          return false
        }

        return true
      }),
    [records, category, subtype, purpose]
  )

  const dynamicOptions = useMemo(() => {
    const fields = specificationFields[category] || []
    const result: Array<{ name: string; values: string[] }> = []

    for (const name of fields) {
      if (name === "Available on Installments" && purpose === "Rent") {
        continue
      }

      const values = Array.from(
        new Set(
          allowedRecords
            .map((record) => detailValue(record, name))
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b))

      if (values.length) result.push({ name, values })
    }

    return result
  }, [allowedRecords, category, purpose])

  const [validationError, setValidationError] = useState(""); const reset = () => { setValidationError("");
    setDraft({
      ...defaultAdvancedFilters,
      listingType: "All",
      propertyTypes: [],
    })
    setAdditional({
      ...emptyExtraFilters,
      details: {},
    })
  }

  const setExtra = (key: keyof ExtraSearchFilters, value: string) => {
    setAdditional((previous) => ({ ...previous, [key]: value }))
  }

  const apply = () => { setValidationError("");
    const minSize = Number(additional.minSize)
    const maxSize = Number(additional.maxSize)
    const minPrice = Number(additional.minPrice)

    const values = [minSize, maxSize, minPrice, draft.maxPriceCrore]

    if (values.some(v => !Number.isFinite(v) || v < 0)) {
      setValidationError("Enter valid non-negative price and size values.")
      return
    }

    if (draft.maxPriceCrore > 100) {
      setValidationError("Maximum price cannot exceed 100 Crore.")
      return
    }

    if (additional.minPrice && minPrice > draft.maxPriceCrore * 10000000) {
      setValidationError("Minimum price cannot exceed maximum price.")
      return
    }

    if (
      additional.minSize &&
      additional.maxSize &&
      minSize > maxSize
    ) { setValidationError("Minimum size cannot exceed maximum size."); return }

    onApply(
      {
        ...draft,
        listingType: "All",
        propertyTypes: [],
        minBedrooms: showRooms ? draft.minBedrooms : "Any",
        minBathrooms: showBathrooms ? draft.minBathrooms : "Any",
        furnishing: residential ? draft.furnishing : [],
        conditions: isPlot ? [] : draft.conditions,
      },
      {
        ...additional,
        details: Object.fromEntries(
          Object.entries(additional.details).filter(
            ([name, value]) =>
              value &&
              dynamicOptions.some((option) => option.name === name)
          )
        ),
      }
    )
  }

  return (
    <div className="max-h-[85dvh] space-y-5 overflow-y-auto p-4 pb-8 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#102B4D]">
            Advanced Filters
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Additional specifications only
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border px-3 py-2 text-sm font-semibold"
        >
          Reset
        </button>
      </div>

      <p className="text-sm text-slate-500">
        Filters are tailored to your existing search
        {category ? ` · ${category}` : ""}
        {subtype ? ` · ${subtype}` : ""}.
      </p>

      {validationError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{validationError}</p>}<div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold">
          <span>Sort by</span>
          <select
            className={fieldClass}
            value={draft.sortBy}
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                sortBy: event.target.value as AdvancedFilters["sortBy"],
              }))
            }
          >
            {sortOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm font-semibold">
          <span>Minimum Price (PKR)</span>
          <input
            type="number"
            min="0"
            step="1000"
            className={fieldClass}
            placeholder="Any minimum"
            value={additional.minPrice}
            onChange={(event) => setExtra("minPrice", event.target.value)}
          />
        </label>

        <label className="space-y-2 text-sm font-semibold">
          <span>Maximum Price (Crore PKR)</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            className={fieldClass}
            value={draft.maxPriceCrore}
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                maxPriceCrore: Number(event.target.value),
              }))
            }
          />
        </label>

        <label className="space-y-2 text-sm font-semibold">
          <span>Property size unit</span>
          <select
            className={fieldClass}
            value={additional.sizeUnit}
            onChange={(event) => setExtra("sizeUnit", event.target.value)}
          >
            {["Marla", "Kanal", "Square Feet"].map((unit) => (
              <option key={unit}>{unit}</option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm font-semibold">
          <span>Minimum Size</span>
          <input
            type="number"
            min="0"
            className={fieldClass}
            value={additional.minSize}
            onChange={(event) => setExtra("minSize", event.target.value)}
            placeholder="Any minimum"
          />
        </label>

        <label className="space-y-2 text-sm font-semibold">
          <span>Maximum Size</span>
          <input
            type="number"
            min="0"
            className={fieldClass}
            value={additional.maxSize}
            onChange={(event) => setExtra("maxSize", event.target.value)}
            placeholder="Any maximum"
          />
        </label>

        {showRooms && (
          <label className="space-y-2 text-sm font-semibold">
            <span>Minimum Bedrooms</span>
            <select
              className={fieldClass}
              value={draft.minBedrooms}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  minBedrooms: event.target.value as AdvancedFilters["minBedrooms"],
                }))
              }
            >
              {countOptions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        )}

        {showBathrooms && (
          <label className="space-y-2 text-sm font-semibold">
            <span>Minimum Bathrooms</span>
            <select
              className={fieldClass}
              value={draft.minBathrooms}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  minBathrooms: event.target.value as AdvancedFilters["minBathrooms"],
                }))
              }
            >
              {countOptions.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        )}

        {!isPlot && category && (
          <label className="space-y-2 text-sm font-semibold">
            <span>Condition</span>
            <select
              className={fieldClass}
              value={draft.conditions[0] ?? ""}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  conditions: event.target.value
                    ? [event.target.value as AdvancedFilters["conditions"][number]]
                    : [],
                }))
              }
            >
              <option value="">Any Condition</option>
              <option>New</option>
              <option>Used</option>
            </select>
          </label>
        )}

        {residential && (
          <label className="space-y-2 text-sm font-semibold">
            <span>Furnishing</span>
            <select
              className={fieldClass}
              value={draft.furnishing[0] ?? ""}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  furnishing: event.target.value
                    ? [event.target.value as AdvancedFilters["furnishing"][number]]
                    : [],
                }))
              }
            >
              <option value="">Any Furnishing</option>
              <option>Furnished</option>
              <option>Unfurnished</option>
            </select>
          </label>
        )}

        {dynamicOptions.map(({ name, values }) => (
          <label key={name} className="space-y-2 text-sm font-semibold">
            <span>{name}</span>
            <select
              className={fieldClass}
              value={additional.details[name] ?? ""}
              onChange={(event) =>
                setAdditional((previous) => ({
                  ...previous,
                  details: {
                    ...previous.details,
                    [name]: event.target.value,
                  },
                }))
              }
            >
              <option value="">Any</option>
              {values.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={draft.featuredOnly}
          onChange={(event) =>
            setDraft((previous) => ({
              ...previous,
              featuredOnly: event.target.checked,
            }))
          }
        />
        Featured listings only
      </label>

      <button
        type="button"
        onClick={apply}
        className="w-full rounded-xl bg-[#102B4D] px-5 py-3 font-semibold text-white hover:bg-[#163E6A]"
      >
        Apply Additional Filters
      </button>
    </div>
  )
}
