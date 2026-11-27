import type { FirebaseProperty } from "@/lib/firebase/properties"
import type { Property } from "@/lib/data/properties"

export type ExtraSearchFilters = {
  minPrice: string
  minSize: string
  maxSize: string
  sizeUnit: string
  details: Record<string, string>
}

export const emptyExtraFilters: ExtraSearchFilters = {
  minPrice: "",
  minSize: "",
  maxSize: "",
  sizeUnit: "Marla",
  details: {},
}

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "")

export function detailValue(
  property: FirebaseProperty,
  name: string
): string {
  const record = property as unknown as Record<string, unknown>
  const details = record.propertyDetails

  const sources: Record<string, unknown>[] = [record]

  if (details && typeof details === "object" && !Array.isArray(details)) {
    sources.unshift(details as Record<string, unknown>)
  }

  for (const source of sources) {
    for (const [key, value] of Object.entries(source)) {
      if (normalize(key) !== normalize(name)) continue
      if (typeof value === "string") return value.trim()
      if (typeof value === "number") return String(value)
      if (typeof value === "boolean") return value ? "Yes" : "No"
    }
  }

  return ""
}

export const specificationFields: Record<string, string[]> = {
  House: [
    "Floor Level", "Floors", "Parking",
    "Car Parking Capacity", "Furnishing",
    "Possession", "Available on Installments",
  ],
  Apartment: [
    "Floor Level", "Floors", "Parking",
    "Car Parking Capacity", "Lift",
    "Room Type", "Bathroom Type",
    "Available on Installments",
  ],
  Plot: [
    "Possession", "Development Status", "Road Width",
    "Frontage", "Irrigation", "Water Source",
    "Road Access", "File Status", "Transfer Status",
    "Available on Installments",
  ],
  Commercial: [
    "Floor Level", "Floors", "Parking",
    "Car Parking Capacity", "Frontage", "Washroom",
    "Clear Height", "Loading Access", "Power Supply",
    "Meeting Rooms", "Available on Installments",
  ],
}

export function matchesExtraFilters(
  source: FirebaseProperty,
  property: Property,
  extra: ExtraSearchFilters
): boolean {
  const minimumPrice = Number(extra.minPrice)

  if (
    extra.minPrice !== "" &&
    Number.isFinite(minimumPrice) &&
    property.priceLacs * 100000 < minimumPrice
  ) return false

  if (extra.minSize !== "" || extra.maxSize !== "") {
    const record = source as unknown as Record<string, unknown>
    const size = Number(record.size)
    const unit = String(record.sizeUnit ?? "").trim().toLowerCase()

    if (
      !Number.isFinite(size) ||
      size <= 0 ||
      unit !== extra.sizeUnit.toLowerCase()
    ) return false

    if (extra.minSize !== "" && size < Number(extra.minSize)) return false
    if (extra.maxSize !== "" && size > Number(extra.maxSize)) return false
  }

  for (const [field, expected] of Object.entries(extra.details)) {
    if (
      expected &&
      detailValue(source, field).toLowerCase() !== expected.toLowerCase()
    ) return false
  }

  return true
}
