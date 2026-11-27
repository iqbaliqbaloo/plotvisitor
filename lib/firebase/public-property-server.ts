import "server-only"
import { cache } from "react"

import {
  getApps,
  initializeApp,
} from "firebase/app"

import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  where,
  type DocumentData,
} from "firebase/firestore/lite"

export type PublicPropertySummary = {
  id: string
  identifier: string
  title: string
  description: string
  city: string
  location: string
  price: number | null
  initialData: Record<string, unknown>
}

const appName = "plotvisitor-public-seo"

function getPublicFirestore() {
  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

  const apiKey =
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY

  if (!projectId || !apiKey) {
    throw new Error("Firebase SEO configuration is missing")
  }

  const existingApp =
    getApps().find((app) => app.name === appName)

  const app =
    existingApp ??
    initializeApp(
      {
        projectId,
        apiKey,
        authDomain:
          process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        appId:
          process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      },
      appName
    )

  return getFirestore(app)
}

function mapApprovedProperty(
  id: string,
  data: DocumentData
): PublicPropertySummary | null {
  if (data.approvalStatus !== "approved") {
    return null
  }

  const readString = (value: unknown) =>
    typeof value === "string" ? value.trim() : ""

  const publicFields = [
    "slug", "propertyId", "title", "ownerId",
    "approvalStatus", "purpose", "type",
    "propertyType", "condition", "furnishing",
    "furnished", "price", "priceLacs",
    "size", "sizeUnit", "area",
    "bedrooms", "bathrooms", "parking",
    "parkingCapacity", "floor", "city",
    "location", "latitude", "longitude",
    "description", "contactNumber",
    "images", "imageUrls", "videoUrl",
    "featured", "createdAt", "propertySubtype",
    "propertyDetails", "contactEmail",
    "ownerName", "agencyName", "ownerAvatar",
    "ownerRating", "ownerReviewCount",
    "responseTime", "ownerProfileUrl",
  ]

  const selectedData = Object.fromEntries(
    publicFields.map((key) => [key, data[key] ?? null])
  )

  // Convert Firestore-specific values into JSON-safe values
  // before passing data from the server to a client component.
  const initialData = JSON.parse(
    JSON.stringify(selectedData)
  ) as Record<string, unknown>

  return {
    id,
    initialData,
    identifier:
      readString(data.slug) ||
      readString(data.propertyId) ||
      id,
    title: readString(data.title) || "Property",
    description: readString(data.description),
    city: readString(data.city),
    location: readString(data.location),
    price:
      typeof data.price === "number"
        ? data.price
        : null,
  }
}

async function getApprovedPublicPropertyUncached(
  identifier: string
): Promise<PublicPropertySummary | null> {
  const value = identifier.trim()

  if (!value || /[/?#\\]/.test(value)) {
    return null
  }

  const db = getPublicFirestore()

  // First try the Firestore document ID.
  // A guest cannot read a private document under
  // the expected Firestore security rules.
  try {
    const snapshot = await getDoc(
      doc(db, "properties", value)
    )

    if (snapshot.exists()) {
      return mapApprovedProperty(
        snapshot.id,
        snapshot.data()
      )
    }
  } catch (error) {
    const code =
      typeof error === "object" &&
      error !== null &&
      "code" in error
        ? String(error.code)
        : ""

    if (code !== "permission-denied") {
      throw error
    }
  }

  // Match the same alternate identifiers supported
  // by the existing property detail component.
  for (const field of ["slug", "propertyId"]) {
    const snapshot = await getDocs(
      query(
        collection(db, "properties"),
        where(field, "==", value),
        where("approvalStatus", "==", "approved"),
        limit(1)
      )
    )

    if (!snapshot.empty) {
      const result = snapshot.docs[0]

      return mapApprovedProperty(
        result.id,
        result.data()
      )
    }
  }

  return null
}



// Share the public property lookup between SEO and page rendering.
// Cached only for the current server request.
export const getApprovedPublicProperty = cache(
  getApprovedPublicPropertyUncached
)