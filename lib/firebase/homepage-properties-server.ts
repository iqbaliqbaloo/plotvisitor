import "server-only"

import { unstable_cache } from "next/cache"
import { getApps, initializeApp } from "firebase/app"

import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
  orderBy,
  limit,
  type DocumentData,
} from "firebase/firestore/lite"

import type { FirebaseProperty } from "@/lib/firebase/properties"
import type { Property } from "@/lib/data/properties"

import {
  firebasePropertyToUiProperty,
  firebaseTimestampToMillis,
} from "@/lib/firebase/property-ui"

const readString = (
  value: unknown,
  fallback = ""
) => {
  return typeof value === "string"
    ? value
    : fallback
}

const readNumber = (
  value: unknown
): number | undefined => {
  return typeof value === "number"
    ? value
    : undefined
}

const readFlexibleNumber = (
  value: unknown
): number | undefined => {
  if (
    typeof value === "number"
  ) {
    return value
  }

  if (
    typeof value === "string"
  ) {
    const match =
      value.match(/\d+/)

    if (match) {
      const parsed =
        Number(match[0])

      return Number.isNaN(parsed)
        ? undefined
        : parsed
    }
  }

  return undefined
}

const readStringArray = (
  value: unknown
): string[] | undefined => {
  if (
    !Array.isArray(value)
  ) {
    return undefined
  }

  return value.filter(
    (
      item
    ): item is string =>
      typeof item === "string"
  )
}

function normalizePurposeValue(
  value: unknown
) {
  const raw =
    readString(value)
      .trim()
      .toLowerCase()

  if (
    raw === "rent"
  ) {
    return "Rent"
  }

  if (
    raw === "sale"
  ) {
    return "Sale"
  }

  return readString(value)
}

function normalizeFurnishedValue(
  value: unknown
) {
  if (
    typeof value === "boolean"
  ) {
    return value
      ? "Furnished"
      : "Unfurnished"
  }

  return readString(value)
}

function mapProperty(
  id: string,
  data: DocumentData
): FirebaseProperty {
  const featured =
    data.featured === true ||
    data.featureListing === true

  const purpose =
    normalizePurposeValue(
      data.purpose ??
        data.listingType
    )

  const location =
    readString(
      data.location ??
        data.address
    )

  const sizeUnit =
    readString(
      data.sizeUnit ??
        data.sizeType
    )

  const floor =
    readString(
      data.floor ??
        (
          data.floors !== undefined &&
          data.floors !== null
            ? String(data.floors)
            : ""
        )
    )

  const parking =
    readString(
      data.parkingCapacity ??
        (
          data.parking !== undefined &&
          data.parking !== null
            ? String(data.parking)
            : ""
        )
    )

  const furnished =
    normalizeFurnishedValue(
      data.furnished ??
        data.furnishing
    )

  const contactNumber =
    readString(
      data.contactNumber ??
        data.contact
    )

  const views =
    readFlexibleNumber(
      data.views ??
        data.totalViews
    )

  return {
    ...data,

    id,

    title:
      readString(
        data.title,
        "Untitled property"
      ),

    ownerId:
      readString(
        data.ownerId
      ),

    approvalStatus:
      readString(
        data.approvalStatus
      ),

    propertyId:
      readString(
        data.propertyId ??
          data.id
      ),

    slug:
      readString(
        data.slug
      ),

    price:
      readNumber(
        data.price
      ),

    priceLacs:
      readNumber(
        data.priceLacs
      ) ??
      (
        typeof data.price === "number"
          ? data.price / 100000
          : undefined
      ),

    purpose,

    listingType:
      readString(
        data.listingType
      ),
    propertySubtype: readString(data.propertySubtype),
    propertyDetails:
      data.propertyDetails &&
      typeof data.propertyDetails === "object" &&
      !Array.isArray(data.propertyDetails)
        ? data.propertyDetails
        : {},

    propertyType:
      readString(
        data.propertyType
      ),

    type:
      readString(
        data.type ??
          data.propertyType
      ),

    city:
      readString(
        data.city
      ),

    location,

    address:
      readString(
        data.address ??
          data.location
      ),

    latitude:
      readNumber(
        data.latitude
      ),

    longitude:
      readNumber(
        data.longitude
      ),

    coordinates:
      data.coordinates &&
      typeof data.coordinates === "object"
        ? data.coordinates
        : (
          typeof data.latitude === "number" &&
          typeof data.longitude === "number"
            ? {
                lat:
                  data.latitude,

                lng:
                  data.longitude,
              }
            : undefined
        ),

    size:
      readNumber(
        data.size
      ),

    sizeUnit,

    sizeType:
      readString(
        data.sizeType ??
          data.sizeUnit
      ),

    area:
      readString(
        data.area
      ),

    bedrooms:
      readFlexibleNumber(
        data.bedrooms
      ),

    bathrooms:
      readFlexibleNumber(
        data.bathrooms
      ),

    condition:
      readString(
        data.condition
      ),

    floor,

    floors:
      readFlexibleNumber(
        data.floors ??
          data.floor
      ),

    parking,

    parkingCapacity:
      parking,

    furnished,

    furnishing:
      normalizeFurnishedValue(
        data.furnishing ??
          data.furnished
      ),

    description:
      readString(
        data.description
      ),

    contactNumber,

    contact:
      readString(
        data.contact ??
          data.contactNumber
      ),

    featured,

    featureListing:
      data.featureListing === true ||
      data.featured === true,

    images:
      readStringArray(
        data.images
      ),

    imageUrls:
      readStringArray(
        data.imageUrls
      ),

    videoUrl:
      readString(
        data.videoUrl
      ),

    status:
      readString(
        data.status
      ),

    views,

    totalViews:
      views,

    approvalDate:
      data.approvalDate,

    expiryDate:
      data.expiryDate,

    createdAt:
      data.createdAt,

    updatedAt:
      data.updatedAt,
  }
}



// PV_SERVER_HOMEPAGE_PROPERTIES_V1

export type HomepagePropertyPreview = Pick<Property,
  "slug" | "title" | "city" | "location" |
  "priceLacs" | "featured" | "images" |
  "bedrooms" | "bathrooms" | "area"
>

function getHomepageDb() {
  const name = "pv-homepage-public"

  const app = getApps().find(item => item.name === name)
    ?? initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    }, name)

  return getFirestore(app)
}

export const getHomepageServerProperties = unstable_cache(
  async (): Promise<HomepagePropertyPreview[]> => {
    const db = getHomepageDb()
    const ref = collection(db, "properties")

    const queries = [
      query(
        ref,
        where("approvalStatus", "==", "approved"),
        where("featured", "==", true),
        orderBy("createdAt", "desc"),
        limit(8)
      ),
      query(
        ref,
        where("approvalStatus", "==", "approved"),
        where("featureListing", "==", true),
        orderBy("createdAt", "desc"),
        limit(8)
      ),
      query(
        ref,
        where("approvalStatus", "==", "approved"),
        orderBy("createdAt", "desc"),
        limit(8)
      ),
    ]

    const snapshots = await Promise.all(
      queries.map(item => getDocs(item))
    )

    const unique = new Map<string, FirebaseProperty>()

    for (const snapshot of snapshots) {
      for (const document of snapshot.docs) {
        const item = mapProperty(
          document.id,
          document.data()
        )

        if (
          item.approvalStatus?.trim().toLowerCase() === "approved"
        ) {
          unique.set(item.id, item)
        }
      }
    }

    const sorted = [...unique.values()]
      .sort((a, b) => {
        const aFeatured = a.featured === true
        const bFeatured = b.featured === true

        if (aFeatured !== bFeatured) {
          return bFeatured ? 1 : -1
        }

        return (
          firebaseTimestampToMillis(b.createdAt) -
          firebaseTimestampToMillis(a.createdAt)
        )
      })
      .map(firebasePropertyToUiProperty)

    const seen = new Set<string>()

    return sorted.filter(property => {
      const id = String(
        property.propertyId || property.slug || ""
      ).trim()

      if (!id || seen.has(id)) return false

      seen.add(id)
      return true
    })
    .slice(0, 8)
    .map(property => ({
      slug: property.slug,
      title: property.title,
      city: property.city,
      location: property.location,
      priceLacs: Number.isFinite(property.priceLacs)
        ? property.priceLacs : 0,
      featured: property.featured,
      images: property.images.slice(0, 1),
      bedrooms: Number.isFinite(property.bedrooms)
        ? property.bedrooms : 0,
      bathrooms: Number.isFinite(property.bathrooms)
        ? property.bathrooms : 0,
      area: property.area,
    }))
  },
  ["pv-homepage-properties-v1"],
  { revalidate: 60 }
)

// PV_SERVER_HOMEPAGE_SUMMARIES_V1

export interface HomepageCitySummary {
  name: string
  count: number
  href: string
}

export interface HomepageLocationRecord {
  city: string
  location: string
}

export interface HomepageMobileListing {
  id: string
  title: string
  city: string
  price: number | null
  image: string
  slug: string
}

export interface HomepagePropertySummary {
  cities: HomepageCitySummary[]
  locations: HomepageLocationRecord[]
  mobileListings: HomepageMobileListing[]
}

export const getHomepagePropertySummary = unstable_cache(
  async (): Promise<HomepagePropertySummary> => {
    const db = getHomepageDb()

    const snapshot = await getDocs(
      query(
        collection(db, "properties"),
        where("approvalStatus", "==", "approved")
      )
    )

    const properties = snapshot.docs
      .map(item => mapProperty(item.id, item.data()))
      .filter(item =>
        item.approvalStatus?.trim().toLowerCase() === "approved"
      )

    const preferred = [
      "Lahore",
      "Islamabad",
      "Rawalpindi",
      "Karachi",
      "Faisalabad",
      "Multan",
      "Peshawar",
      "Quetta",
    ]

    const order = new Map(
      preferred.map((city, index) => [
        city.toLowerCase(),
        index,
      ])
    )

    const counts = new Map<
      string,
      { name: string; count: number }
    >()

    const locations = new Map<
      string,
      HomepageLocationRecord
    >()

    const seen = new Set<string>()

    for (const property of properties) {
      const city = property.city?.trim() || ""
      const location = property.location || ""

      if (location) {
        const key =
          city.toLowerCase() + "|" +
          location.toLowerCase()

        if (!locations.has(key)) {
          locations.set(key, {
            city: property.city || "",
            location,
          })
        }
      }

      const id = String(
        property.propertyId || property.id || ""
      ).trim()

      if (!id || seen.has(id)) continue
      seen.add(id)

      if (!city) continue

      const key = city.toLowerCase()
      const existing = counts.get(key)

      if (existing) {
        existing.count += 1
      } else {
        counts.set(key, {
          name: preferred.find(
            value => value.toLowerCase() === key
          ) ?? city,
          count: 1,
        })
      }
    }

    const cities = [...counts.values()]
      .sort((a, b) => {
        const aRank = order.get(
          a.name.toLowerCase()
        ) ?? Number.MAX_SAFE_INTEGER

        const bRank = order.get(
          b.name.toLowerCase()
        ) ?? Number.MAX_SAFE_INTEGER

        if (aRank !== bRank) return aRank - bRank
        if (a.count !== b.count) return b.count - a.count

        return a.name.localeCompare(b.name)
      })
      .slice(0, 6)
      .map(item => ({
        ...item,
        href:
          "/portal/properties/search?city=" +
          encodeURIComponent(item.name),
      }))

    const mobileListings: HomepageMobileListing[] = []
    const mobileSeen = new Set<string>()

    for (const item of properties) {
      const slug =
        item.slug || item.propertyId || item.id

      const key = String(slug || item.id).trim()

      if (!key || mobileSeen.has(key)) continue

      mobileSeen.add(key)

      const price =
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price > 0
          ? item.price
          : typeof item.priceLacs === "number" &&
            Number.isFinite(item.priceLacs * 100000) &&
            item.priceLacs > 0
            ? item.priceLacs * 100000
            : null

      mobileListings.push({
        id: item.id,
        title: item.title || "Property",
        city: item.city || "",
        price,
        image: item.imageUrls?.[0] || "",
        slug,
      })

      if (mobileListings.length === 4) break
    }

    return {
      cities,
      locations: [...locations.values()],
      mobileListings,
    }
  },
  ["pv-homepage-property-summary-v1"],
  { revalidate: 60 }
)