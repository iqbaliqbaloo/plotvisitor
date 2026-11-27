import type { FirebaseProperty } from "@/lib/firebase/properties"

type CompareField = {
  label: string
  value: (property: FirebaseProperty) => string
}

const specifications: Record<string, string[]> = {
  House: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  "Upper Portion": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  "Lower Portion": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  Farmhouse: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  Villa: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  Townhouse: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  Flat: ["Bedrooms", "Bathrooms", "Floor Level", "Parking", "Furnishing"],
  "Studio Apartment": ["Bathrooms", "Floor Level", "Furnishing"],
  Penthouse: ["Bedrooms", "Bathrooms", "Floor Level", "Parking", "Furnishing"],
  "Duplex Apartment": ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  "Serviced Apartment": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  "Rental Apartment Room": ["Room Type", "Bathroom Type", "Furnishing", "Floor Level", "Hourly Rate", "24 Hours Rate"],
  "Residential Plot": ["Possession", "Development Status", "Road Width"],
  "Commercial Plot": ["Possession", "Development Status", "Road Width", "Frontage"],
  "Agricultural Land": ["Irrigation", "Water Source", "Road Access"],
  "Industrial Plot": ["Development Status", "Power Supply", "Road Access"],
  "Plot File": ["File Status", "Transfer Status"],
  Shop: ["Floor Level", "Frontage", "Washroom"],
  Office: ["Floor Level", "Furnishing", "Parking", "Meeting Rooms"],
  Showroom: ["Floor Level", "Frontage", "Parking"],
  Warehouse: ["Clear Height", "Loading Access", "Power Supply"],
  Factory: ["Power Supply", "Loading Access", "Covered Area"],
  Building: ["Floors", "Parking", "Covered Area"],
  Plaza: ["Floors", "Parking", "Covered Area"],
}

const installmentTypes = new Set([
  "House", "Upper Portion", "Lower Portion", "Farmhouse",
  "Villa", "Townhouse", "Flat", "Studio Apartment",
  "Penthouse", "Duplex Apartment", "Serviced Apartment",
  "Residential Plot", "Commercial Plot", "Industrial Plot",
  "Shop", "Office", "Showroom", "Building", "Plaza",
])

const missing = "Not specified"
const notApplicable = "Not applicable"

function category(p: FirebaseProperty): string {
  return String(p.propertyType || p.type || "")
}

function subtype(p: FirebaseProperty): string {
  return String(p.propertySubtype || p.propertyType || p.type || "")
}

function hasValue(value: unknown): boolean {
  return value !== undefined && value !== null &&
    value !== "" && (!Array.isArray(value) || value.length > 0)
}

function display(value: unknown): string {
  if (!hasValue(value)) return missing
  if (typeof value === "boolean") return value ? "Yes" : "No"
  if (Array.isArray(value)) return value.map(String).join(", ")
  return String(value)
}
function details(p: FirebaseProperty): Record<string, unknown> {
  const value = p.propertyDetails
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

function specificationValue(p: FirebaseProperty, name: string): string {
  const d = details(p)

  const fallback: Record<string, unknown> = {
    Bedrooms: p.bedrooms,
    Bathrooms: p.bathrooms,
    Floors: p.floor || p.floors,
    "Floor Level": p.floor,
    Parking: p.parkingCapacity || p.parking,
    Furnishing: p.furnishing || p.furnished,
    Condition: p.condition,
  }

  const storageKey =
    name === "Hourly Rate" ? "hourlyRate" :
    name === "24 Hours Rate" ? "dailyRate" : name

  const value = hasValue(d[storageKey])
    ? d[storageKey]
    : fallback[storageKey]

  if (
    (name === "Hourly Rate" || name === "24 Hours Rate") &&
    typeof value === "number" && value > 0
  ) {
    return `Rs ${value.toLocaleString("en-PK")}`
  }

  return display(value)
}

function area(p: FirebaseProperty): string {
  if (typeof p.size === "number" && p.size > 0) {
    return `${p.size} ${p.sizeUnit || p.sizeType || ""}`.trim()
  }
  return p.area?.trim() || missing
}

function price(p: FirebaseProperty): string {
  const amount = typeof p.price === "number" && p.price > 0
    ? p.price
    : (p.priceLacs || 0) * 100000

  return amount > 0
    ? `Rs ${amount.toLocaleString("en-PK")}`
    : missing
}

function applicable(p: FirebaseProperty, name: string): boolean {
  const type = subtype(p)
  const fields = specifications[type] || []
  const purpose = String(p.purpose || p.listingType || "").toLowerCase()

  if (name === "Condition" || name === "Construction Date") {
    return category(p) !== "Plot"
  }
  if (name === "Installments Available") {
    return installmentTypes.has(type) &&
      (purpose.includes("sale") || purpose.includes("sell"))
  }
  if (name === "Amenities") return type !== "Plot File"
  return fields.includes(name)
}
export function buildCompareFields(
  properties: FirebaseProperty[]
): CompareField[] {
  const common: CompareField[] = [
    { label: "Price", value: price },
    { label: "Purpose", value: p => display(p.purpose || p.listingType) },
    { label: "Category", value: p => display(category(p)) },
    { label: "Subcategory", value: p => display(p.propertySubtype || subtype(p)) },
    { label: "Location", value: p => display(p.location || p.address || p.city) },
    { label: "Area", value: area },
  ]

  const names = [...new Set(properties.flatMap(p => {
    const type = subtype(p)
    const result = [...(specifications[type] || [])]

    if (category(p) !== "Plot") {
      result.push("Condition", "Construction Date")
    }

    if (applicable(p, "Installments Available")) {
      result.push("Installments Available")
    }

    if (type !== "Plot File" && hasValue(details(p).amenities)) {
      result.push("Amenities")
    }

    return result
  }))]

  const specific: CompareField[] = names.map(name => ({
    label: name === "Parking" ? "Car Parking Capacity" : name,
    value: p => {
      if (!applicable(p, name)) return notApplicable

      const d = details(p)

      if (name === "Construction Date") {
        return display(d.buildDate || d.yearBuilt)
      }
      if (name === "Installments Available") {
        return display(d.installments)
      }
      if (name === "Amenities") {
        return display(d.amenities)
      }

      return specificationValue(p, name)
    },
  }))

  return [...common, ...specific]
}
