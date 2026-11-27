import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage"

import {
  firebaseDb,
  firebaseStorage,
} from "@/lib/firebase/client"

import {
  watermarkImageFile,
} from "@/lib/media-watermark"

export interface FirebaseProperty {
  id: string
  title: string
  ownerId: string
  approvalStatus: string

  approvalDate?: unknown
  expiryDate?: unknown
  createdAt?: unknown
  updatedAt?: unknown

  propertyId?: string
  slug?: string

  price?: number
  priceLacs?: number

  purpose?: string
  listingType?: string

  propertyType?: string
  type?: string

  city?: string
  location?: string
  address?: string

  latitude?: number
  longitude?: number

  coordinates?: {
    lat: number
    lng: number
  }

  size?: number
  sizeUnit?: string
  sizeType?: string
  area?: string

  bedrooms?: number
  bathrooms?: number

  condition?: string
  floor?: string
  floors?: number

  parking?: string
  parkingCapacity?: string

  furnished?: string
  furnishing?: string

  description?: string

  contactNumber?: string
  contact?: string

  featured?: boolean
  featureListing?: boolean

  images?: string[]
  imageUrls?: string[]

  videoUrl?: string

  status?: string

  views?: number
  totalViews?: number

  [key: string]: unknown
}

export interface CreatePropertyValues {
  propertyDetails?: Record<string, string | number | boolean | string[]>;
  title: string

  
  propertySubtype?: string
propertyType:
    | "House"
    | "Apartment"
    | "Plot"
    | "Commercial"

  purpose:
    | "Sale"
    | "Rent"

  city: string
  location: string

  latitude?: number
  longitude?: number

  price: number

  size: number

  sizeUnit:
    | "Square Feet"
    | "Marla"
    | "Kanal"

  bedrooms: number
  bathrooms: number

  condition:
    | "New"
    | "Used"

  floor: string

  parkingCapacity: string

  furnishing:
    | "Furnished"
    | "Semi Furnished"
    | "Unfurnished"

  description: string

  contactNumber: string

  featured: boolean
}

export interface SavePropertyInput {
  ownerId: string

  values: CreatePropertyValues

  images: File[]

  video?: File | null

  mode:
    | "draft"
    | "submit"

  draftId?: string

  existingImageUrls?: string[]
  existingVideoUrl?: string
}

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

function getTimestampMillis(
  value: unknown
) {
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

  return 0
}

function isDraftProperty(
  property:
    FirebaseProperty
) {
  const status =
    (
      property.approvalStatus ||
      property.status ||
      ""
    )
      .trim()
      .toLowerCase()

  return status === "draft"
}

export async function getPropertyDraft(
  ownerId: string,
  propertyDocumentId: string
): Promise<FirebaseProperty | null> {
  if (
    !ownerId ||
    !propertyDocumentId
  ) {
    return null
  }

  const snapshot =
    await getDoc(
      doc(
        firebaseDb,
        "properties",
        propertyDocumentId
      )
    )

  if (
    !snapshot.exists()
  ) {
    return null
  }

  const property =
    mapProperty(
      snapshot.id,
      snapshot.data()
    )

  if (
    property.ownerId !== ownerId ||
    !isDraftProperty(property)
  ) {
    return null
  }

  return property
}

export async function getUserDraft(
  ownerId: string
): Promise<FirebaseProperty | null> {
  if (!ownerId) {
    return null
  }

  const snapshot =
    await getDocs(
      query(
        collection(
          firebaseDb,
          "properties"
        ),
        where(
          "ownerId",
          "==",
          ownerId
        )
      )
    )

  const drafts =
    snapshot.docs
      .map(
        (
          item
        ) =>
          mapProperty(
            item.id,
            item.data()
          )
      )
      .filter(
        isDraftProperty
      )
      .sort(
        (
          a,
          b
        ) =>
          Math.max(
            getTimestampMillis(
              b.updatedAt
            ),
            getTimestampMillis(
              b.createdAt
            )
          ) -
          Math.max(
            getTimestampMillis(
              a.updatedAt
            ),
            getTimestampMillis(
              a.createdAt
            )
          )
      )

  if (
    drafts.length === 0
  ) {
    return null
  }

  const newestDraft =
    drafts[0]

  const duplicateDrafts =
    drafts.slice(1)

  if (
    duplicateDrafts.length > 0
  ) {
    await Promise.all(
      duplicateDrafts.map(
        async (
          duplicate
        ) => {
          try {
            await deletePropertyDraft(
              {
                ownerId,

                propertyDocumentId:
                  duplicate.id,
              }
            )
          } catch (
            error
          ) {
            console.warn(
              "Unable to remove duplicate draft:",
              duplicate.id,
              error
            )
          }
        }
      )
    )
  }

  return newestDraft
}

async function deleteStorageUrl(
  url: string
) {
  if (!url) {
    return
  }

  try {
    await deleteObject(
      ref(
        firebaseStorage,
        url
      )
    )
  } catch (
    error
  ) {
    console.warn(
      "Unable to delete property media:",
      error
    )
  }
}

export async function deletePropertyDraft({
  ownerId,
  propertyDocumentId,
}: {
  ownerId: string
  propertyDocumentId: string
}) {
  if (
    !ownerId ||
    !propertyDocumentId
  ) {
    return
  }

  const propertyRef =
    doc(
      firebaseDb,
      "properties",
      propertyDocumentId
    )

  const snapshot =
    await getDoc(
      propertyRef
    )

  /*
   * Draft was already deleted.
   * Treat stale UI state as success.
   */
  if (
    !snapshot.exists()
  ) {
    return
  }

  const property =
    mapProperty(
      snapshot.id,
      snapshot.data()
    )

  /*
   * Only the actual owner can delete.
   */
  if (
    property.ownerId !== ownerId
  ) {
    throw new Error(
      "You do not have permission to delete this draft."
    )
  }

  /*
   * Prevent this helper from deleting
   * submitted / approved properties.
   */
  if (
    !isDraftProperty(
      property
    )
  ) {
    throw new Error(
      "This property is no longer a draft."
    )
  }

  const imageUrls =
    property.images?.length
      ? property.images
      : property.imageUrls ?? []

  await Promise.all(
    imageUrls.map(
      async (
        url
      ) => {
        try {
          await deleteStorageUrl(
            url
          )
        } catch (
          error
        ) {
          console.warn(
            "Unable to delete draft image:",
            url,
            error
          )
        }
      }
    )
  )

  if (
    property.videoUrl
  ) {
    try {
      await deleteStorageUrl(
        property.videoUrl
      )
    } catch (
      error
    ) {
      console.warn(
        "Unable to delete draft video:",
        error
      )
    }
  }

  await deleteDoc(
    propertyRef
  )
}

function createPropertyId() {
  const randomPart =
    Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()

  const timePart =
    Date.now()
      .toString(36)
      .slice(-4)
      .toUpperCase()

  return `${randomPart}${timePart}`
}

function createSlug(
  title: string,
  propertyId: string
) {
  const normalized =
    title
      .trim()
      .toLowerCase()
      .replace(
        /[^a-z0-9]+/g,
        "-"
      )
      .replace(
        /^-+|-+$/g,
        ""
      )

  return `${normalized || "property"}-${propertyId.toLowerCase()}`
}

function getFileExtension(
  file: File
) {
  const mime =
    file.type
      .toLowerCase()

  if (
    mime === "image/jpeg"
  ) {
    return "jpg"
  }

  if (
    mime === "image/png"
  ) {
    return "png"
  }

  if (
    mime === "image/webp"
  ) {
    return "webp"
  }

  if (
    mime === "video/mp4"
  ) {
    return "mp4"
  }

  if (
    mime === "video/webm"
  ) {
    return "webm"
  }

  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()

  return extension || "bin"
}

async function uploadPropertyImage({
  ownerId,
  propertyDocumentId,
  file,
  index,
}: {
  ownerId: string
  propertyDocumentId: string
  file: File
  index: number
}) {
  /*
   * Permanent PlotVisitor watermark
   * is baked into the image before upload.
   */
  const watermarkedFile =
    await watermarkImageFile(
      file
    )

  const extension =
    getFileExtension(
      watermarkedFile
    )

  const imageRef =
    ref(
      firebaseStorage,
      `properties/${ownerId}/${propertyDocumentId}/images/image-${index + 1}.${extension}`
    )

  await uploadBytes(
    imageRef,
    watermarkedFile,
    {
      contentType:
        watermarkedFile.type ||
        "image/jpeg",
    }
  )

  return getDownloadURL(
    imageRef
  )
}

async function uploadPropertyVideo({
  ownerId,
  propertyDocumentId,
  file,
}: {
  ownerId: string
  propertyDocumentId: string
  file: File
}) {
  const extension =
    getFileExtension(
      file
    )

  const videoRef =
    ref(
      firebaseStorage,
      `properties/${ownerId}/${propertyDocumentId}/video/property-video.${extension}`
    )

  await uploadBytes(
    videoRef,
    file,
    {
      contentType:
        file.type,
    }
  )

  return getDownloadURL(
    videoRef
  )
}

export async function deleteAllUserDrafts(
  ownerId: string
) {
  if (!ownerId) {
    return
  }

  const snapshot =
    await getDocs(
      query(
        collection(
          firebaseDb,
          "properties"
        ),

        where(
          "ownerId",
          "==",
          ownerId
        )
      )
    )

  const drafts =
    snapshot.docs
      .map(
        (
          item
        ) =>
          mapProperty(
            item.id,
            item.data()
          )
      )
      .filter(
        isDraftProperty
      )

  await Promise.all(
    drafts.map(
      async (
        draft
      ) => {
        try {
          await deletePropertyDraft(
            {
              ownerId,

              propertyDocumentId:
                draft.id,
            }
          )
        } catch (
          error
        ) {
          console.warn(
            "Unable to remove draft:",
            draft.id,
            error
          )
        }
      }
    )
  )
}

export async function savePropertyListing({
  ownerId,
  values,
  images,
  video = null,
  mode,
  draftId,
  existingImageUrls = [],
  existingVideoUrl = "",
}: SavePropertyInput) {
  if (!ownerId) {
    throw new Error(
      "Authenticated user is required."
    )
  }

  if (
    existingImageUrls.length +
      images.length >
    10
  ) {
    throw new Error(
      "Maximum 10 property images are allowed."
    )
  }

  const propertyRef =
    draftId
      ? doc(
          firebaseDb,
          "properties",
          draftId
        )
      : doc(
          collection(
            firebaseDb,
            "properties"
          )
        )

  let propertyId =
    createPropertyId()

  let existingCreatedAt:
    unknown =
      null

  if (draftId) {
    const snapshot =
      await getDoc(
        propertyRef
      )

    if (
      !snapshot.exists()
    ) {
      throw new Error(
        "The draft you are editing no longer exists."
      )
    }

    const current =
      mapProperty(
        snapshot.id,
        snapshot.data()
      )

    if (
      current.ownerId !== ownerId
    ) {
      throw new Error(
        "You do not have permission to edit this draft."
      )
    }

    if (
      !isDraftProperty(
        current
      )
    ) {
      throw new Error(
        "Only draft properties can be edited from this form."
      )
    }

    propertyId =
      current.propertyId ||
      propertyId

    existingCreatedAt =
      current.createdAt
  }

  const slug =
    createSlug(
      values.title,
      propertyId
    )

  const uploadedImageUrls =
    images.length > 0
      ? await Promise.all(
          images.map(
            (
              file,
              index
            ) =>
              uploadPropertyImage(
                {
                  ownerId,

                  propertyDocumentId:
                    propertyRef.id,

                  file,

                  index:
                    existingImageUrls.length +
                    index,
                }
              )
          )
        )
      : []

  const imageUrls =
    [
      ...existingImageUrls,
      ...uploadedImageUrls,
    ]

  let videoUrl =
    existingVideoUrl

  if (video) {
    videoUrl =
      await uploadPropertyVideo(
        {
          ownerId,

          propertyDocumentId:
            propertyRef.id,

          file:
            video,
        }
      )
  }

  const area =
    `${values.size} ${values.sizeUnit}`

  const priceLacs =
    values.price > 0
      ? values.price / 100000
      : 0

  const latitude =
    typeof values.latitude === "number" &&
    Number.isFinite(values.latitude) &&
    values.latitude >= -90 &&
    values.latitude <= 90
      ? values.latitude
      : null

  const longitude =
    typeof values.longitude === "number" &&
    Number.isFinite(values.longitude) &&
    values.longitude >= -180 &&
    values.longitude <= 180
      ? values.longitude
      : null
  const approvalStatus =
    mode === "draft"
      ? "draft"
      : "pending"

  const mobileListingType =
    values.purpose === "Sale"
      ? "sale"
      : "rent"

  const mobileFurnished =
    values.furnishing !==
    "Unfurnished"

  const parsedFloor =
    Number.parseInt(
      values.floor,
      10
    )

  const parsedParking =
    Number.parseInt(
      values.parkingCapacity,
      10
    )

  const propertyData =
    {
      ownerId,

      propertyId,

      id:
        propertyId,

      slug,

      title:
        values.title.trim(),

      propertyType:
        values.propertyType,
      propertySubtype: values.propertySubtype || "",
      propertyDetails: values.propertyDetails ?? {},

      type:
        values.propertyType,

      purpose:
        values.purpose,

      listingType:
        mobileListingType,

      city:
        values.city.trim(),

      location:
        values.location.trim(),

      address:
        values.location.trim(),

      latitude,

      longitude,

      coordinates:
        latitude !== null &&
        longitude !== null
          ? {
              lat:
                latitude,

              lng:
                longitude,
            }
          : null,

      price:
        values.price,

      priceLacs,

      currency:
        "PKR",

      size:
        values.size,

      sizeUnit:
        values.sizeUnit,

      sizeType:
        values.sizeUnit,

      area,

      bedrooms:
        values.bedrooms,

      bathrooms:
        values.bathrooms,

      condition:
        values.condition,

      floor:
        values.floor.trim(),

      floors:
        Number.isNaN(
          parsedFloor
        )
          ? null
          : parsedFloor,

      parkingCapacity:
        values.parkingCapacity.trim(),

      parking:
        Number.isNaN(
          parsedParking
        )
          ? 0
          : parsedParking,

      furnishing:
        values.furnishing,

      furnished:
        mobileFurnished,

      description:
        values.description.trim(),

      contactNumber:
        values.contactNumber.trim(),

      contact:
        values.contactNumber.trim(),

      images:
        imageUrls,

      imageUrls,

      videoUrl,

      imageCount:
        imageUrls.length,

      featured:
        values.featured,

      featureListing:
        values.featured,

      boosted:
        false,

      approvalStatus,

      status:
        approvalStatus,

      approvalDate:
        null,

      expiryDate:
        null,

      views:
        0,

      totalViews:
        0,

      leadCount:
        0,

      messageInquiries:
        0,

      shareCount:
        0,

      whatsappClicks:
        0,

      deviceType:
        "web",

      updatedAt:
        serverTimestamp(),
    }

  await setDoc(
    propertyRef,

    draftId
      ? {
          ...propertyData,

          createdAt:
            existingCreatedAt,
        }
      : {
          ...propertyData,

          createdAt:
            serverTimestamp(),
        },

    {
      merge:
        Boolean(
          draftId
        ),
    }
  )

  return {
    id:
      propertyRef.id,

    propertyId,

    slug,

    approvalStatus,

    imageUrls,

    videoUrl,
  }
}

export function watchApprovedProperties(
  callback: (properties: FirebaseProperty[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return watchHomepageApprovedProperties(callback, onError)
}
export function watchUserProperties(
  uid: string,

  callback: (
    properties:
      FirebaseProperty[]
  ) => void,

  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const userPropertiesQuery =
    query(
      collection(
        firebaseDb,
        "properties"
      ),

      where(
        "ownerId",
        "==",
        uid
      )
    )

  return onSnapshot(
    userPropertiesQuery,

    (
      snapshot
    ) => {
      callback(
        snapshot.docs.map(
          (
            item
          ) =>
            mapProperty(
              item.id,
              item.data()
            )
        )
      )
    },

    (
      error
    ) => {
      onError?.(
        error
      )
    }
  )
}



/**
 * Homepage-only approved-property subscription.
 * Shares one Firestore listener between homepage consumers.
 * Does not modify the existing watchApprovedProperties API.
 */
type HomepagePropertySubscriber = {
  callback: (properties: FirebaseProperty[]) => void
  onError?: (error: Error) => void
}

const homepageSubscribers = new Set<HomepagePropertySubscriber>()

let homepageUnsubscribe: Unsubscribe | null = null
let homepageCache: FirebaseProperty[] | null = null

export function watchHomepageApprovedProperties(
  callback: (properties: FirebaseProperty[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const subscriber: HomepagePropertySubscriber = {
    callback,
    onError,
  }

  homepageSubscribers.add(subscriber)

  // Reuse cached public cards while Firestore reconnects.
  if (homepageCache !== null) {
    callback(homepageCache)
  }

  if (!homepageUnsubscribe) {
    const propertiesQuery = query(
      collection(firebaseDb, "properties"),
      where("approvalStatus", "==", "approved")
    )

    try {
      homepageUnsubscribe = onSnapshot(
        propertiesQuery,
        (snapshot) => {
          const properties = snapshot.docs.map((item) =>
            mapProperty(item.id, item.data())
          )

          homepageCache = properties

          for (const current of homepageSubscribers) {
            try {
              current.callback(properties)
            } catch (error) {
              console.error("Homepage property callback failed:", error)
            }
          }
        },
        (error) => {
          for (const current of homepageSubscribers) {
            try {
              current.onError?.(error)
            } catch (callbackError) {
              console.error(
                "Homepage property error callback failed:",
                callbackError
              )
            }
          }
        }
      )
    } catch (error) {
      homepageSubscribers.delete(subscriber)
      throw error
    }
  }

  return () => {
    homepageSubscribers.delete(subscriber)

    if (homepageSubscribers.size === 0) {
      homepageUnsubscribe?.()
      homepageUnsubscribe = null
      // Keep cached public cards for repeat navigation.
    }
  }
}

// Limited homepage property cards.
// Supports both existing featured fields.
export function watchHomepageTopProperties(
  callback: (properties: FirebaseProperty[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const ref = collection(firebaseDb, "properties")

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

  const results: Array<FirebaseProperty[] | null> = [
    null,
    null,
    null,
  ]

  const unsubscribers: Unsubscribe[] = []
  let fallbackUnsubscribe: Unsubscribe | null = null
  let closed = false
  let usingFallback = false

  const emit = () => {
    if (closed || usingFallback) return
    if (results.some((group) => group === null)) return

    const unique = new Map<string, FirebaseProperty>()

    for (const group of results) {
      for (const property of group ?? []) {
        unique.set(property.id, property)
      }
    }

    callback(Array.from(unique.values()))
  }

  const fallback = (error: Error) => {
    if (closed || usingFallback) return

    usingFallback = true

    console.warn(
      "Limited card query failed. Using existing listener:",
      error
    )

    unsubscribers.forEach((stop) => stop())

    fallbackUnsubscribe = watchHomepageApprovedProperties(
      callback,
      onError
    )
  }

  try {
    queries.forEach((propertyQuery, index) => {
      const stop = onSnapshot(
        propertyQuery,
        (snapshot) => {
          if (closed || usingFallback) return

          results[index] = snapshot.docs.map((item) =>
            mapProperty(item.id, item.data())
          )

          emit()
        },
        fallback
      )

      unsubscribers.push(stop)
    })
  } catch (error) {
    fallback(
      error instanceof Error
        ? error
        : new Error(String(error))
    )
  }

  return () => {
    closed = true
    unsubscribers.forEach((stop) => stop())
    fallbackUnsubscribe?.()
  }
}


/* PV_PROPERTY_CURSOR_V1 */
export type PropertyPageCursor =
  import("firebase/firestore").QueryDocumentSnapshot<DocumentData>

export interface PropertyCursorPage {
  properties: FirebaseProperty[]
  cursor: PropertyPageCursor | null
  hasMore: boolean
  documentsFetched: number
}

export async function getApprovedPropertyPage(
  cursor: PropertyPageCursor | null = null,
  pageSize = 24
): Promise<PropertyCursorPage> {
  const { startAfter, documentId } =
    await import("firebase/firestore")

  const size = Math.max(
    1,
    Math.min(48, Math.trunc(pageSize) || 24)
  )

  const constraints = [
    where("approvalStatus", "==", "approved"),
    orderBy("createdAt", "desc"),
    orderBy(documentId(), "desc"),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(size),
  ]

  const snapshot = await getDocs(
    query(
      collection(firebaseDb, "properties"),
      ...constraints
    )
  )

  const properties = snapshot.docs.map(item =>
    mapProperty(item.id, item.data())
  )

  return {
    properties,
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === size,
    documentsFetched: snapshot.size,
  }
}


// PV_FEATURED_CURSOR_V2

export async function getFeaturedPropertyPage(
  cursor: PropertyPageCursor | null = null,
  pageSize = 24
): Promise<PropertyCursorPage> {
  const { documentId, startAfter, or, and } =
    await import("firebase/firestore")

  const size = Math.max(
    1,
    Math.min(48, Math.trunc(pageSize) || 24)
  )

  const snapshot = await getDocs(query(
    collection(firebaseDb, "properties"),
    and(
      where("approvalStatus", "==", "approved"),
      or(
        where("featured", "==", true),
        where("featureListing", "==", true)
      )
    ),
    orderBy("createdAt", "desc"),
    orderBy(documentId(), "desc"),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(size)
  ))

  return {
    properties: snapshot.docs.map(item =>
      mapProperty(item.id, item.data())
    ),
    cursor: snapshot.docs.at(-1) ?? null,
    hasMore: snapshot.size === size,
    documentsFetched: snapshot.size
  }
}