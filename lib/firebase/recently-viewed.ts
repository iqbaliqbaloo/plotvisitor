import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { firebaseAuth, firebaseDb } from "@/lib/firebase/client"

export interface RecentlyViewedRecord {
  id: string
  userId: string
  propertySlug: string
  propertyId?: string
  viewedAt?: unknown
  createdAt?: unknown
  updatedAt?: unknown
}

export class AuthRequiredError extends Error {
  constructor(message = "Authentication required") {
    super(message)
    this.name = "AuthRequiredError"
  }
}

const recentlyViewedCollection = collection(
  firebaseDb,
  "recentlyViewed"
)

const recentlyViewedDocId = (
  uid: string,
  propertySlug: string
) => `${uid}:${propertySlug}`

export async function addRecentlyViewedProperty(
  propertySlug: string,
  propertyId?: string
): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return
  }

  const id = recentlyViewedDocId(uid, propertySlug)

  await setDoc(
    doc(firebaseDb, "recentlyViewed", id),
    {
      id,
      userId: uid,
      propertySlug,
      propertyId: propertyId ?? propertySlug,
      viewedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
}

export async function getRecentlyViewedPropertySlugs(): Promise<
  string[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      recentlyViewedCollection,
      where("userId", "==", uid),
      orderBy("viewedAt", "desc")
    )
  )

  return snapshot.docs
    .map((docSnapshot) => {
      const data = docSnapshot.data()
      return typeof data.propertySlug === "string"
        ? data.propertySlug
        : null
    })
    .filter((slug): slug is string => slug !== null)
}

export async function loadRecentlyViewedRecords(): Promise<
  RecentlyViewedRecord[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      recentlyViewedCollection,
      where("userId", "==", uid),
      orderBy("viewedAt", "desc")
    )
  )

  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data()

    return {
      id: docSnapshot.id,
      userId: typeof data.userId === "string" ? data.userId : uid,
      propertySlug:
        typeof data.propertySlug === "string"
          ? data.propertySlug
          : "",
      propertyId:
        typeof data.propertyId === "string"
          ? data.propertyId
          : undefined,
      viewedAt: data.viewedAt,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    }
  })
}
