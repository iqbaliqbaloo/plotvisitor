"use client"

import PropertyDetailExperience from "@/components/portal/properties/PropertyDetailExperience"
import {
  useEffect,
  useRef,
  useState,
} from "react"

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  type DocumentData,
} from "firebase/firestore"

import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Home,
  Loader2,
  MapPin,
  Ruler,
} from "lucide-react"

import Link from "next/link"

import {
  firebaseDb,
} from "@/lib/firebase/client"

import {
  Badge,
} from "@/components/ui/badge"

interface FirebaseDetailProperty {
  id: string
  slug: string

  title: string
  propertyId: string

  ownerId: string
  approvalStatus: string

  purpose: string
  type: string
  propertyType: string

  condition: string
  furnishing: string
  furnished: string

  price: number
  priceLacs: number

  size: number
  sizeUnit: string
  area: string

  bedrooms: number
  bathrooms: number

  parking: string
  parkingCapacity: string

  floor: string

  city: string
  location: string

  latitude?: number
  longitude?: number

  description: string
  contactNumber: string

  images: string[]
  imageUrls: string[]
  videoUrl: string

  featured: boolean

  createdAt?: unknown

  propertySubtype?: string
  propertyDetails?: Record<string, unknown>

  contactEmail?: string
  ownerName?: string
  agencyName?: string
  ownerAvatar?: string
  ownerRating?: number
  ownerReviewCount?: number
  responseTime?: string
  ownerProfileUrl?: string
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
  value: unknown,
  fallback = 0
) => {
  return typeof value === "number"
    ? value
    : fallback
}

const readStringArray = (
  value: unknown
) => {
  if (!Array.isArray(value)) {
    return []
  }

  return value.filter(
    (item): item is string =>
      typeof item === "string"
  )
}

const mapFirebaseProperty = (
  id: string,
  data: DocumentData
): FirebaseDetailProperty => {
  return {
    id,

    slug:
      readString(
        data.slug
      ) || id,

    title:
      readString(
        data.title,
        "Untitled Property"
      ),

    propertyId:
      readString(
        data.propertyId,
        id
      ),

    ownerId:
      readString(
        data.ownerId
      ),

    approvalStatus:
      readString(
        data.approvalStatus,
        data.status ??
          "draft"
      ),

    purpose:
      readString(
        data.purpose,
        "Sale"
      ),

    type:
      readString(
        data.type ??
          data.propertyType,
        "House"
      ),

    propertyType:
      readString(
        data.propertyType ??
          data.type,
        ""
      ),

    condition:
      readString(
        data.condition,
        ""
      ),

    furnishing:
      readString(
        data.furnishing ??
          data.furnished,
        ""
      ),

    furnished:
      readString(
        data.furnished ??
          data.furnishing,
        ""
      ),

    price:
      readNumber(
        data.price
      ),

    priceLacs:
      readNumber(
        data.priceLacs,
        readNumber(
          data.price
        ) / 100000
      ),

    size:
      readNumber(
        data.size
      ),

    sizeUnit:
      readString(
        data.sizeUnit
      ),

    area:
      readString(
        data.area
      ),

    bedrooms:
      readNumber(
        data.bedrooms
      ),

    bathrooms:
      readNumber(
        data.bathrooms
      ),

    parking:
      readString(
        data.parking ??
          data.parkingCapacity
      ),

    parkingCapacity:
      readString(
        data.parkingCapacity ??
          data.parking
      ),

    floor:
      readString(
        data.floor
      ),

    city:
      readString(
        data.city
      ),

    location:
      readString(
        data.location
      ),

    latitude:
      typeof data.latitude ===
      "number"
        ? data.latitude
        : undefined,

    longitude:
      typeof data.longitude ===
      "number"
        ? data.longitude
        : undefined,

    description:
      readString(
        data.description
      ),

    contactNumber:
      readString(
        data.contactNumber
      ),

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

    featured:
      typeof data.featured ===
      "boolean"
        ? data.featured
        : false,

    propertySubtype:
      readString(data.propertySubtype),

    propertyDetails:
      data.propertyDetails &&
      typeof data.propertyDetails === "object" &&
      !Array.isArray(data.propertyDetails)
        ? data.propertyDetails as Record<string, unknown>
        : {},

    
    contactEmail: readString(data.contactEmail),
    ownerName: readString(data.ownerName),
    agencyName: readString(data.agencyName),
    ownerAvatar: readString(data.ownerAvatar),
    ownerRating:
      typeof data.ownerRating === "number"
        ? data.ownerRating
        : undefined,
    ownerReviewCount:
      typeof data.ownerReviewCount === "number"
        ? data.ownerReviewCount
        : undefined,
    responseTime: readString(data.responseTime),
    ownerProfileUrl: readString(data.ownerProfileUrl),
    createdAt: data.createdAt,
  
  }
}

const loadFirebaseProperty =
  async (
    identifier: string
  ) => {
    const directRef =
      doc(
        firebaseDb,
        "properties",
        identifier
      )

    const directSnapshot =
      await getDoc(
        directRef
      )

    if (
      directSnapshot.exists()
    ) {
      return mapFirebaseProperty(
        directSnapshot.id,
        directSnapshot.data()
      )
    }

    const slugQuery =
      query(
        collection(
          firebaseDb,
          "properties"
        ),
        where(
          "slug",
          "==",
          identifier
        ),
        limit(1)
      )

    const slugSnapshot =
      await getDocs(
        slugQuery
      )

    if (
      !slugSnapshot.empty
    ) {
      const result =
        slugSnapshot.docs[0]

      return mapFirebaseProperty(
        result.id,
        result.data()
      )
    }

    const propertyIdQuery =
      query(
        collection(
          firebaseDb,
          "properties"
        ),
        where(
          "propertyId",
          "==",
          identifier
        ),
        limit(1)
      )

    const propertyIdSnapshot =
      await getDocs(
        propertyIdQuery
      )

    if (
      !propertyIdSnapshot.empty
    ) {
      const result =
        propertyIdSnapshot.docs[0]

      return mapFirebaseProperty(
        result.id,
        result.data()
      )
    }

    return null
  }

const getStatusLabel = (
  status: string
) => {
  const normalized =
    status
      .trim()
      .toLowerCase()

  if (
    normalized ===
    "approved"
  ) {
    return "Active"
  }

  if (
    normalized ===
      "pending" ||
    normalized ===
      "under_review" ||
    normalized ===
      "in_process"
  ) {
    return "Pending Approval"
  }

  return "Draft"
}

const FirebasePropertyDetailClient =
  ({
    identifier,
    initialProperty,
  }: {
    identifier: string
    initialProperty?: {
      id: string;
      data: Record<string, unknown>;
    } | null;
  }) => {
    const [
      property,
      setProperty,
    ] =
      useState<FirebaseDetailProperty | null>(
        initialProperty
          ? mapFirebaseProperty(
              initialProperty.id,
              initialProperty.data
            )
          : null
      )

    const [
      loading,
      setLoading,
    ] =
      useState(!initialProperty)

    const [
      error,
      setError,
    ] =
      useState("")

    const [
      activeMedia,
      setActiveMedia,
    ] =
      useState(0)

    const activeVideoRef =
      useRef<HTMLVideoElement | null>(
        null
      )

    useEffect(() => {
      if (initialProperty) {
        return;
      }

      let cancelled = false

      const loadProperty =
        async () => {
          try {
            setLoading(
              true
            )

            setError(
              ""
            )

            setActiveMedia(
              0
            )

            const result =
              await loadFirebaseProperty(
                identifier
              )

            if (
              cancelled
            ) {
              return
            }

            if (!result) {
              setError(
                "This property could not be found."
              )

              setProperty(
                null
              )

              return
            }

            setProperty(
              result
            )
          } catch (error) {
            console.error(
              "Firebase property detail failed:",
              error
            )

            if (
              cancelled
            ) {
              return
            }

            setError(
              "Unable to load this property."
            )
          } finally {
            if (
              !cancelled
            ) {
              setLoading(
                false
              )
            }
          }
        }

      void loadProperty()

      return () => {
        cancelled =
          true
      }
    }, [identifier, initialProperty])

    const propertyImages =
      property
        ? property.images.length >
          0
          ? property.images
          : property.imageUrls
        : []

    const mediaItems = [
      ...propertyImages.map(
        (src) => ({
          type:
            "image" as const,

          src,
        })
      ),

      ...(property?.videoUrl
        ? [
            {
              type:
                "video" as const,

              src:
                property.videoUrl,
            },
          ]
        : []),
    ]

    const displayedActiveMedia =
      activeMedia < mediaItems.length ? activeMedia : 0

    const currentMedia = mediaItems[displayedActiveMedia]

    const goToNextMedia =
      () => {
        if (
          mediaItems.length <
          2
        ) {
          return
        }

        setActiveMedia(
          (current) =>
            (current + 1) %
            mediaItems.length
        )
      }

    const goToPreviousMedia =
      () => {
        if (
          mediaItems.length <
          2
        ) {
          return
        }

        setActiveMedia(
          (current) =>
            current === 0
              ? mediaItems.length -
                1
              : current - 1
        )
      }

    useEffect(() => {
      if (
        mediaItems.length ===
        0
      ) {
        return
      }

      /*
       * VIDEO
       *
       * No image-style timer is used.
       * The video plays until the end.
       * onEnded moves to the next media.
       */
      if (
        currentMedia?.type ===
        "video"
      ) {
        const video =
          activeVideoRef.current

        if (!video) {
          return
        }

        video.currentTime =
          0

        const playPromise =
          video.play()

        if (playPromise) {
          void playPromise.catch(
            () => {
              /*
               * Some browsers block
               * automatic playback
               * when a video contains
               * audio.
               *
               * Controls remain visible,
               * so the user can start it
               * manually.
               */
            }
          )
        }

        return () => {
          video.pause()
        }
      }

      /*
       * IMAGE
       *
       * Keep image on screen
       * for four seconds.
       */
      if (
        mediaItems.length <
        2
      ) {
        return
      }

      const timer =
        window.setTimeout(
          () => {
            setActiveMedia(
              (current) =>
                (current + 1) %
                mediaItems.length
            )
          },
          4000
        )

      return () => {
        window.clearTimeout(
          timer
        )
      }
    }, [
      activeMedia,
      currentMedia?.type,
      mediaItems.length,
    ])

    if (loading) {
      return (
        <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">

            <Loader2 className="size-5 animate-spin" />

            Loading property...

          </div>
        </div>
      )
    }

    if (
      error ||
      !property
    ) {
      return (
        <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card p-6 text-center">

          <FileText className="size-10 text-muted-foreground" />

          <div>

            <h1 className="text-xl font-semibold text-foreground">
              Property unavailable
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {error ||
                "This property could not be loaded."}
            </p>

          </div>

          <Link
            href="/portal/account/my-listings"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            <ArrowLeft className="size-4" />

            Back to My Listings
          </Link>

        </div>
      )
    }

    const priceLabel =
      property.price > 0
        ? `PKR ${property.price.toLocaleString()}`
        : property.priceLacs >
            0
          ? `PKR ${property.priceLacs.toLocaleString()} Lac`
          : "Price on request"

    const statusLabel =
      getStatusLabel(
        property.approvalStatus
      )

    const mapUrl =
      typeof property.latitude ===
        "number" &&
      typeof property.longitude ===
        "number"
        ? `https://www.google.com/maps?q=${property.latitude},${property.longitude}`
        : property.location
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              property.location
            )}`
          : ""

    return (
      <PropertyDetailExperience
        property={property}
        mediaItems={mediaItems}
        activeMedia={displayedActiveMedia}
        onMediaChange={setActiveMedia}
        onPrevious={goToPreviousMedia}
        onNext={goToNextMedia}
        statusLabel={statusLabel}
        priceLabel={priceLabel}
        mapUrl={mapUrl}
      />
    )
  }

  export default FirebasePropertyDetailClient
