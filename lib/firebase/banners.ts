import {
  collection,
  onSnapshot,
  query,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  firebaseDb,
} from "@/lib/firebase/client"

export interface LiveBanner {
  id: string
  title: string
  subtitle: string
  imageUrl: string
  buttonText: string
  buttonUrl: string
  isActive: boolean
  order: number
  createdAt?: unknown
}

const BANNER_COLLECTIONS = [
  "banners",
  "cmsBanners",
]

function readString(
  value: unknown,
  fallback = ""
) {
  return typeof value === "string"
    ? value.trim()
    : fallback
}

function readNumber(
  value: unknown,
  fallback = 0
) {
  if (typeof value === "number") {
    return value
  }

  if (typeof value === "string") {
    const parsed = Number(value)

    if (!Number.isNaN(parsed)) {
      return parsed
    }
  }

  return fallback
}

function readBoolean(
  value: unknown,
  fallback = true
) {
  if (typeof value === "boolean") {
    return value
  }

  if (typeof value === "string") {
    const normalized =
      value.trim().toLowerCase()

    if (
      normalized === "true" ||
      normalized === "active"
    ) {
      return true
    }

    if (
      normalized === "false" ||
      normalized === "inactive"
    ) {
      return false
    }
  }

  return fallback
}

function firstString(
  values: unknown[]
) {
  for (const value of values) {
    const result = readString(value)

    if (result) {
      return result
    }
  }

  return ""
}

function mapBanner(
  id: string,
  data: DocumentData
): LiveBanner {
  const imageUrl =
    firstString([
      data.imageUrl,
      data.imageURL,
      data.image,
      data.bannerImage,
      data.bannerImageUrl,
      data.bannerUrl,
      data.coverImage,
      data.coverImageUrl,
      data.photoUrl,
      data.thumbnail,
      data.thumbnailUrl,
    ])

  const title =
    firstString([
      data.title,
      data.heading,
      data.name,
      data.bannerTitle,
    ])

  const subtitle =
    firstString([
      data.subtitle,
      data.description,
      data.subTitle,
      data.bannerSubtitle,
      data.caption,
    ])

  const buttonText =
    firstString([
      data.buttonText,
      data.ctaText,
      data.actionText,
      data.buttonLabel,
    ])

  const buttonUrl =
    firstString([
      data.buttonUrl,
      data.ctaUrl,
      data.actionUrl,
      data.url,
      data.link,
      data.redirectUrl,
    ])

  const isActive =
    readBoolean(
      data.isActive ??
        data.active ??
        data.enabled,
      true
    )

  const status =
    readString(
      data.status
    ).toLowerCase()

  return {
    id,
    title,
    subtitle,
    imageUrl,
    buttonText,
    buttonUrl,

    isActive:
      isActive &&
      status !== "inactive" &&
      status !== "draft",

    order:
      readNumber(
        data.order ??
          data.priority ??
          data.sortOrder ??
          data.sequence,
        0
      ),

    createdAt:
      data.createdAt,
  }
}

export function watchBanners(
  callback: (
    banners: LiveBanner[]
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const results =
    new Map<
      string,
      LiveBanner[]
    >()

  const emit = () => {
    const unique =
      new Map<
        string,
        LiveBanner
      >()

    for (
      const banners of
        results.values()
    ) {
      for (
        const banner of banners
      ) {
        if (
          !banner.isActive ||
          !banner.imageUrl
        ) {
          continue
        }

        if (
          !unique.has(
            banner.id
          )
        ) {
          unique.set(
            banner.id,
            banner
          )
        }
      }
    }

    const banners =
      Array.from(
        unique.values()
      ).sort(
        (a, b) =>
          a.order - b.order
      )

    callback(banners)
  }

  const unsubscribers =
    BANNER_COLLECTIONS.map(
      (collectionName) =>
        onSnapshot(
          query(
            collection(
              firebaseDb,
              collectionName
            )
          ),

          (snapshot) => {
            results.set(
              collectionName,

              snapshot.docs.map(
                (item) =>
                  mapBanner(
                    item.id,
                    item.data()
                  )
              )
            )

            emit()
          },

          (error) => {
            console.warn(
              `Unable to load ${collectionName}:`,
              error
            )

            onError?.(error)
          }
        )
    )

  return () => {
    unsubscribers.forEach(
      (unsubscribe) =>
        unsubscribe()
    )
  }
}