import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  firebaseDb,
} from "@/lib/firebase/client"

import type {
  Project,
} from "@/lib/data/projects"

function readString(
  value: unknown,
  fallback = ""
) {
  return typeof value ===
    "string"
    ? value
    : fallback
}

function readStringArray(
  value: unknown
): string[] {
  if (
    !Array.isArray(
      value
    )
  ) {
    return []
  }

  return value.filter(
    (
      item
    ): item is string =>
      typeof item ===
      "string"
  )
}

function readMoney(
  value: unknown
) {
  if (
    typeof value ===
    "number"
  ) {
    return value
  }

  if (
    typeof value ===
    "string"
  ) {
    const parsed =
      Number(
        value.replace(
          /,/g,
          ""
        )
      )

    if (
      !Number.isNaN(
        parsed
      )
    ) {
      return parsed
    }
  }

  return 0
}

function normalizeType(
  value: unknown
):
  | "Residential"
  | "Commercial" {
  const type =
    readString(
      value
    )
      .trim()
      .toLowerCase()

  return type ===
    "commercial"
    ? "Commercial"
    : "Residential"
}

export function mapCmsProject(
  id: string,
  data: DocumentData
): Project {
  const minimumPrice =
    readMoney(
      data.minimumPrice
    )

  const maximumPrice =
    readMoney(
      data.maximumPrice
    )

  const imageUrl =
    readString(
      data.imageUrl
    )

  const city =
    readString(
      data.city
    )

  const area =
    readString(
      data.area
    )

  return {
    id,

    slug:
      id,

    title:
      readString(
        data.title,
        "Untitled project"
      ),

    type:
      normalizeType(
        data.type
      ),

    city,

    area,

    location:
      [area, city]
        .filter(
          Boolean
        )
        .join(", "),

    priceMinLacs:
      minimumPrice /
      100000,

    priceMaxLacs:
      maximumPrice /
      100000,

    overview:
      readString(
        data.description
      ),

    features:
      readStringArray(
        data.features
      ),

    contactPhone:
      readString(
        data.phoneNumber
      ),

    whatsappNumber:
      readString(
        data.whatsAppNumber ??
          data.phoneNumber
      ),

    images:
      imageUrl
        ? [
            imageUrl,
          ]
        : [],

    brochureUrl:
      readString(
        data.pdfUrl
      ),

    pdfName:
      readString(
        data.pdfName
      ),

    createdAt:
      data.createdAt,

    updatedAt:
      data.updatedAt,
  }
}

export function watchProjects(
  callback: (
    projects:
      Project[]
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const projectsQuery =
    query(
      collection(
        firebaseDb,
        "cmsProjects"
      )
    )

  return onSnapshot(
    projectsQuery,

    (
      snapshot
    ) => {
      callback(
        snapshot.docs.map(
          (
            item
          ) =>
            mapCmsProject(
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

export async function getProjectById(
  id: string
): Promise<Project | null> {
  if (!id) {
    return null
  }

  const snapshot =
    await getDoc(
      doc(
        firebaseDb,
        "cmsProjects",
        id
      )
    )

  if (
    !snapshot.exists()
  ) {
    return null
  }

  return mapCmsProject(
    snapshot.id,
    snapshot.data()
  )
}