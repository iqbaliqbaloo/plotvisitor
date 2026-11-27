import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"

import { firebaseAuth, firebaseDb } from "@/lib/firebase/client"

export type VisitRequestStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"

export interface VisitRequestRecord {
  id: string
  userId: string
  propertySlug: string
  propertyTitle: string
  propertyLocation: string
  propertyImage: string
  requestedDate: string
  requestedTime: string
  submittedDate?: string
  status: VisitRequestStatus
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

const visitRequestsCollection = collection(
  firebaseDb,
  "visitRequests"
)

export async function submitVisitRequest(input: {
  propertySlug: string
  propertyTitle: string
  propertyLocation: string
  propertyImage: string
  requestedDate: string
  requestedTime: string
  submittedDate?: string
  status?: VisitRequestStatus
}): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    throw new AuthRequiredError(
      "Authentication required before submitting a visit request."
    )
  }

  const requestId = `${uid}:${input.propertySlug}:${Date.now()}`

  await setDoc(
    doc(firebaseDb, "visitRequests", requestId),
    {
      id: requestId,
      userId: uid,
      propertySlug: input.propertySlug,
      propertyTitle: input.propertyTitle,
      propertyLocation: input.propertyLocation,
      propertyImage: input.propertyImage,
      requestedDate: input.requestedDate,
      requestedTime: input.requestedTime,
      submittedDate: input.submittedDate ?? new Date().toISOString(),
      status: input.status ?? "Pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  )
}

export async function getVisitRequests(): Promise<
  VisitRequestRecord[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      visitRequestsCollection,
      where("userId", "==", uid),
      orderBy("createdAt", "desc")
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
      propertyTitle:
        typeof data.propertyTitle === "string"
          ? data.propertyTitle
          : "",
      propertyLocation:
        typeof data.propertyLocation === "string"
          ? data.propertyLocation
          : "",
      propertyImage:
        typeof data.propertyImage === "string"
          ? data.propertyImage
          : "",
      requestedDate:
        typeof data.requestedDate === "string"
          ? data.requestedDate
          : "",
      requestedTime:
        typeof data.requestedTime === "string"
          ? data.requestedTime
          : "",
      submittedDate:
        typeof data.submittedDate === "string"
          ? data.submittedDate
          : undefined,
      status:
        typeof data.status === "string" &&
        ["Pending", "Confirmed", "Completed", "Cancelled"].includes(
          data.status
        )
          ? (data.status as VisitRequestStatus)
          : "Pending",
      createdAt:
        toIsoString(data.createdAt) ?? new Date(0).toISOString(),
      updatedAt: toIsoString(data.updatedAt),
    }
  })
}

export async function cancelVisitRequest(
  visitRequestId: string
): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    throw new AuthRequiredError(
      "Authentication required before cancelling a visit request."
    )
  }

  const requestRef = doc(firebaseDb, "visitRequests", visitRequestId)

  await updateDoc(requestRef, {
    status: "Cancelled",
    updatedAt: serverTimestamp(),
  })
}
