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

export type PropertyInquiryAction =
  | "Call"
  | "SMS"
  | "Chat"
  | "WhatsApp"

export interface PropertyInquiryRecord {
  id: string
  userId: string
  propertySlug: string
  propertyId?: string
  action: PropertyInquiryAction
  createdAt: string
  updatedAt?: string
}

const toIsoString = (value: unknown): string | undefined => {
  if (typeof value === "string") {
    return value
  }

  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate?: () => Date }).toDate === "function"
  ) {
    return (
      (value as { toDate: () => Date }).toDate().toISOString()
    )
  }

  return undefined
}

export class AuthRequiredError extends Error {
  constructor(message = "Authentication required") {
    super(message)
    this.name = "AuthRequiredError"
  }
}

const propertyInquiriesCollection = collection(
  firebaseDb,
  "inquiries"
)

export async function addPropertyInquiry(
  propertySlug: string,
  action: PropertyInquiryAction,
  propertyId?: string
): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    throw new AuthRequiredError(
      "Authentication required before storing an inquiry."
    )
  }

  const inquiryId = `${uid}:${propertySlug}:${Date.now()}`

  await setDoc(
    doc(firebaseDb, "inquiries", inquiryId),
    {
      id: inquiryId,
      userId: uid,
      propertySlug,
      propertyId: propertyId ?? propertySlug,
      action,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  )
}

export async function getPropertyInquiries(): Promise<
  PropertyInquiryRecord[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      propertyInquiriesCollection,
      where("userId", "==", uid),
      orderBy("createdAt", "desc")
    )
  )

  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data()

    const actionValue = data.action

    const normalizedAction: PropertyInquiryAction =
      typeof actionValue === "string" &&
      ["Call", "SMS", "Chat", "WhatsApp"].includes(actionValue)
        ? (actionValue as PropertyInquiryAction)
        : "Call"

    return {
      id: docSnapshot.id,
      userId:
        typeof data.userId === "string"
          ? data.userId
          : uid,
      propertySlug:
        typeof data.propertySlug === "string"
          ? data.propertySlug
          : "",
      propertyId:
        typeof data.propertyId === "string"
          ? data.propertyId
          : undefined,
      action: normalizedAction,
      createdAt:
        toIsoString(data.createdAt) ?? new Date(0).toISOString(),
      updatedAt: toIsoString(data.updatedAt),
    }
  })
}
