import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { firebaseAuth, firebaseDb } from "@/lib/firebase/client"

export interface SavedPropertyRecord {
  id: string
  userId: string
  propertySlug: string
  propertyId?: string
  createdAt?: unknown
  updatedAt?: unknown
}

export class AuthRequiredError extends Error {
  constructor(message = "Authentication required") {
    super(message)
    this.name = "AuthRequiredError"
  }
}

const getAuthenticatedUid = (): string => {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    throw new AuthRequiredError(
      "Authentication required before saving a property."
    )
  }

  return uid
}

const savedPropertiesCollection = collection(
  firebaseDb,
  "savedProperties"
)

const savedPropertiesDocId = (
  uid: string,
  propertySlug: string
) => {
  return `${uid}:${propertySlug}`
}

export async function isPropertySaved(
  propertySlug: string
): Promise<boolean> {
  const uid = getAuthenticatedUid()

  const snapshot = await getDocs(
    query(
      savedPropertiesCollection,
      where("userId", "==", uid),
      where("propertySlug", "==", propertySlug)
    )
  )

  return !snapshot.empty
}

export async function getSavedPropertySlugs(): Promise<string[]> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      savedPropertiesCollection,
      where("userId", "==", uid)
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

export async function toggleSavedProperty(
  propertySlug: string,
  propertyId?: string
): Promise<boolean> {
  const uid = getAuthenticatedUid()
  const docId = savedPropertiesDocId(uid, propertySlug)
  const docRef = doc(firebaseDb, "savedProperties", docId)

  const existing = await getDocs(
    query(
      savedPropertiesCollection,
      where("userId", "==", uid),
      where("propertySlug", "==", propertySlug)
    )
  )

  if (!existing.empty) {
    await Promise.all(existing.docs.map((item) => deleteDoc(item.ref)))
    return false
  }

  await setDoc(
    docRef,
    {
      id: docId,
      userId: uid,
      propertySlug,
      propertyId: propertyId ?? propertySlug,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )

  return true
}

export async function loadSavedPropertyRecords(): Promise<
  SavedPropertyRecord[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      savedPropertiesCollection,
      where("userId", "==", uid)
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
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    }
  })
}


