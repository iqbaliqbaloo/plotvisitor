import type { FirebaseProperty } from "./firebase/properties"

export type IndexPurpose = "sale" | "rent"

export type IndexAreaUnit = "sqft" | "marla" | "kanal"

export interface IndexListing {
  id: string
  city: string
  location: string
  category: string
  subtype: string
  purpose: IndexPurpose
  price: number
  size: number | null
  unit: IndexAreaUnit | null
}

export interface IndexFilters {
  purpose: IndexPurpose
  city?: string
  location?: string
  category?: string
  subtype?: string
  size?: number
  unit?: IndexAreaUnit
}

export const MIN_INDEX_SAMPLE = 5

export function cleanText(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ")
    : ""
}

export function normalizeText(value: unknown): string {
  return cleanText(value).toLowerCase()
}

export function positiveNumber(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
      ? value
      : null
}

export function normalizePurpose(value: unknown): IndexPurpose | null {
  const text = normalizeText(value)

  if (["sale", "sell", "buy", "for sale"].includes(text)) {
    return "sale"
  }

  if (["rent", "lease", "for rent"].includes(text)) {
    return "rent"
  }

  return null
}

export function normalizeAreaUnit(value: unknown): IndexAreaUnit | null {
  const text = normalizeText(value).replace(/\./g, "")

  if (["square feet", "square foot", "sq ft", "sqft", "ft2", "ft²"].includes(text)) {
    return "sqft"
  }

  if (["marla", "marlas"].includes(text)) {
    return "marla"
  }

  if (["kanal", "kanals"].includes(text)) {
    return "kanal"
  }

  return null
}

export function toIndexListing(
  property: FirebaseProperty,
  now = Date.now()
): IndexListing | null {
  if (normalizeText(property.approvalStatus) !== "approved") {
    return null
  }

  const status = normalizeText(property.status)

  if ([
    "sold", "rented", "expired", "deleted",
    "inactive", "archived", "rejected", "draft",
  ].includes(status)) {
    return null
  }

  const expiry = property.expiryDate

  let expiryTime = NaN

  if (
    expiry &&
    typeof expiry === "object" &&
    "toMillis" in expiry &&
    typeof expiry.toMillis === "function"
  ) {
    expiryTime = expiry.toMillis()
  } else if (typeof expiry === "string") {
    expiryTime = Date.parse(expiry)
  } else if (expiry instanceof Date) {
    expiryTime = expiry.getTime()
  }

  if (Number.isFinite(expiryTime) && expiryTime <= now) {
    return null
  }

  const purpose =
    normalizePurpose(property.purpose) ??
    normalizePurpose(property.listingType)

  const directPrice = positiveNumber(property.price)
  const lacs = positiveNumber(property.priceLacs)

  const price = directPrice ??
    (lacs === null ? null : positiveNumber(lacs * 100000))

  const city = cleanText(property.city)

  const category =
    cleanText(property.propertyType) ||
    cleanText(property.type)

  if (!property.id || !purpose || price === null || !city || !category) {
    return null
  }

  return {
    id: property.id,
    city,
    location: cleanText(property.location),
    category,
    subtype: cleanText(property.propertySubtype),
    purpose,
    price,
    size: positiveNumber(property.size),
    unit:
      normalizeAreaUnit(property.sizeUnit) ??
      normalizeAreaUnit(property.sizeType),
  }
}

export function prepareIndexListings(
  properties: FirebaseProperty[],
  now = Date.now()
): IndexListing[] {
  const unique = new Map<string, IndexListing>()

  for (const property of properties) {
    const listing = toIndexListing(property, now)

    if (listing) {
      unique.set(listing.id, listing)
    }
  }

  return [...unique.values()]
}

export function filterIndexListings(
  listings: IndexListing[],
  filters: IndexFilters
): IndexListing[] {
  return listings.filter((listing) => {
    if (listing.purpose !== filters.purpose) return false

    if (
      filters.city &&
      normalizeText(listing.city) !== normalizeText(filters.city)
    ) return false

    if (
      filters.location &&
      normalizeText(listing.location) !== normalizeText(filters.location)
    ) return false

    if (
      filters.category &&
      normalizeText(listing.category) !== normalizeText(filters.category)
    ) return false

    if (
      filters.subtype &&
      normalizeText(listing.subtype) !== normalizeText(filters.subtype)
    ) return false

    if (filters.unit && listing.unit !== filters.unit) {
      return false
    }

    if (
      filters.size !== undefined &&
      listing.size !== filters.size
    ) return false

    return true
  })
}

export function median(values: number[]): number | null {
  const sorted = values
    .filter(value => Number.isFinite(value) && value > 0)
    .sort((a, b) => a - b)

  if (!sorted.length) return null

  const middle = Math.floor(sorted.length / 2)

  return sorted.length % 2
    ? sorted[middle]
    : sorted[middle - 1] / 2 + sorted[middle] / 2
}

export function average(values: number[]): number | null {
  const valid = values.filter(
    value => Number.isFinite(value) && value > 0
  )

  if (!valid.length) return null

  return valid.reduce(
    (total, value) => total + value / valid.length,
    0
  )
}

export function calculateIndexStats(listings: IndexListing[]) {
  const prices = listings.map(item => item.price)
  const sorted = [...prices].sort((a, b) => a - b)

  return {
    count: listings.length,
    sufficient: listings.length >= MIN_INDEX_SAMPLE,
    median: median(prices),
    average: average(prices),
    minimum: sorted[0] ?? null,
    maximum: sorted[sorted.length - 1] ?? null,
  }
}

export function calculatePricePerUnit(
  listings: IndexListing[],
  unit: IndexAreaUnit
) {
  const values: number[] = []

  for (const listing of listings) {
    if (listing.unit !== unit || listing.size === null) {
      continue
    }

    const rate = positiveNumber(listing.price / listing.size)

    if (rate !== null) {
      values.push(rate)
    }
  }

  return {
    unit,
    count: values.length,
    sufficient: values.length >= MIN_INDEX_SAMPLE,
    median: median(values),
    average: average(values),
  }
}

export function getCommunityStats(listings: IndexListing[]) {
  const groups = new Map<
    string,
    { city: string; location: string; listings: IndexListing[] }
  >()

  for (const listing of listings) {
    if (!listing.location) continue

    const key =
      normalizeText(listing.city) + "::" +
      normalizeText(listing.location)

    const group = groups.get(key) ?? {
      city: listing.city,
      location: listing.location,
      listings: [],
    }

    group.listings.push(listing)
    groups.set(key, group)
  }

  return [...groups.values()]
    .map(group => ({
      city: group.city,
      location: group.location,
      ...calculateIndexStats(group.listings),
    }))
    .sort((a, b) =>
      b.count - a.count ||
      a.location.localeCompare(b.location)
    )
}

export function getUniqueIndexOptions(values: unknown[]): string[] {
  const unique = new Map<string, string>()

  for (const value of values) {
    const text = cleanText(value)

    if (text && !unique.has(normalizeText(text))) {
      unique.set(normalizeText(text), text)
    }
  }

  return [...unique.values()].sort(
    (a, b) => a.localeCompare(b)
  )
}

export function calculatePriceChange(
  previous: number,
  current: number
): number | null {
  if (
    !Number.isFinite(previous) ||
    !Number.isFinite(current) ||
    previous <= 0 ||
    current <= 0
  ) {
    return null
  }

  const result = ((current - previous) / previous) * 100

  return Number.isFinite(result) ? result : null
}

export function calculatePriceIndex(
  base: number,
  current: number
): number | null {
  if (
    !Number.isFinite(base) ||
    !Number.isFinite(current) ||
    base <= 0 ||
    current <= 0
  ) {
    return null
  }

  const result = (current / base) * 100

  return Number.isFinite(result) ? result : null
}

export function formatIndexPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return "Not available"
  }

  if (value >= 10000000) {
    return `PKR ${(value / 10000000).toFixed(2)} Crore`
  }

  if (value >= 100000) {
    return `PKR ${(value / 100000).toFixed(2)} Lakh`
  }

  return `PKR ${value.toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`
}