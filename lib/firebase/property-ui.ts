import type { Property } from "@/lib/data/properties"
import type { FirebaseProperty } from "@/lib/firebase/properties"

export function firebaseTimestampToMillis(
  value: unknown
): number {
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (
      value as {
        toMillis?: unknown
      }
    ).toMillis === "function"
  ) {
    return (
      value as {
        toMillis: () => number
      }
    ).toMillis()
  }

  if (value instanceof Date) {
    return value.getTime()
  }

  return 0
}

function timestampToDateString(
  value: unknown
): string {
  const millis =
    firebaseTimestampToMillis(
      value
    )

  if (!millis) {
    return ""
  }

  return new Date(
    millis
  )
    .toISOString()
    .slice(0, 10)
}

function normalizePurpose(
  value?: string
): "Sale" | "Rent" {
  return value
    ?.trim()
    .toLowerCase() ===
    "rent"
    ? "Rent"
    : "Sale"
}

function normalizeType(
  value?: string
):
  | "House"
  | "Apartment"
  | "Commercial"
  | "Plot" {
  const normalized =
    value
      ?.trim()
      .toLowerCase()

  if (
    normalized ===
    "apartment"
  ) {
    return "Apartment"
  }

  if (
    normalized ===
    "commercial"
  ) {
    return "Commercial"
  }

  if (
    normalized === "plot"
  ) {
    return "Plot"
  }

  return "House"
}

function normalizeCondition(
  value?: string
): "New" | "Used" {
  return value
    ?.trim()
    .toLowerCase() ===
    "used"
    ? "Used"
    : "New"
}

function normalizeFurnished(
  value?: string
): "Furnished" | "Unfurnished" {
  return value
    ?.trim()
    .toLowerCase() ===
    "furnished"
    ? "Furnished"
    : "Unfurnished"
}

export function firebasePropertyToUiProperty(
  property: FirebaseProperty
): Property {
  const images =
    property.images?.length
      ? property.images
      : property.imageUrls ??
        []

  const priceLacs =
    typeof property.priceLacs ===
    "number"
      ? property.priceLacs
      : typeof property.price ===
          "number"
        ? property.price /
          100000
        : 0

  const latitude =
    typeof property.latitude ===
    "number"
      ? property.latitude
      : property
          .coordinates
          ?.lat ?? 0

  const longitude =
    typeof property.longitude ===
    "number"
      ? property.longitude
      : property
          .coordinates
          ?.lng ?? 0

  const slug =
    property.slug?.trim() ||
    property.propertyId?.trim() ||
    property.id

  return {
    slug,

    title:
      property.title?.trim() ||
      "Untitled property",

    priceLacs,

    purpose:
      normalizePurpose(
        property.purpose
      ),

    type:
      normalizeType(
        property.propertyType ||
          property.type
      ),

    condition:
      normalizeCondition(
        property.condition
      ),

    furnished:
      normalizeFurnished(
        property.furnishing ||
          property.furnished
      ),

    area:
      property.area?.trim() ||
      [
        property.size,
        property.sizeUnit,
      ]
        .filter(Boolean)
        .join(" ") ||
      "-",

    bedrooms:
      typeof property.bedrooms ===
      "number"
        ? property.bedrooms
        : 0,

    bathrooms:
      typeof property.bathrooms ===
      "number"
        ? property.bathrooms
        : 0,

    parking:
      property.parking?.trim() ||
      property.parkingCapacity?.trim() ||
      "-",

    floor:
      property.floor?.trim() ||
      "-",

    city:
      property.city?.trim() ||
      "",

    location:
      property.location?.trim() ||
      property.city?.trim() ||
      "Location unavailable",

    coordinates: {
      lat: latitude,
      lng: longitude,
    },

    postedAt:
      timestampToDateString(
        property.createdAt
      ),

    propertyId:
      property.propertyId?.trim() ||
      property.id,

    description:
      property.description?.trim() ||
      "",

    imageCount:
      images.length,

    featured:
      property.featured ===
      true,

    dealerId:
      property.ownerId,

    views:
      typeof property.views ===
      "number"
        ? property.views
        : 0,

    images,
  }
}