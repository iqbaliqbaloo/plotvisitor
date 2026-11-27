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

export type SupportRequestType = "complaint" | "feedback"
export type SupportRequestStatus =
  | "pending"
  | "in-review"
  | "resolved"

export interface SupportRequestRecord {
  id: string
  userId: string
  phone: string
  name: string
  email: string
  subject: string
  message: string
  requestType: SupportRequestType
  status: SupportRequestStatus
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

export interface SupportRequestInput {
  phone: string
  name: string
  email: string
  subject: string
  message: string
  requestType: SupportRequestType
}

export class AuthRequiredError extends Error {
  constructor(message = "Authentication required") {
    super(message)
    this.name = "AuthRequiredError"
  }
}

const supportRequestsCollection = collection(
  firebaseDb,
  "supportRequests"
)

export async function saveSupportRequest(
  input: SupportRequestInput
): Promise<void> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    throw new AuthRequiredError(
      "Authentication required before creating a support request."
    )
  }

  const requestId = `${uid}:${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  await setDoc(
    doc(firebaseDb, "supportRequests", requestId),
    {
      id: requestId,
      userId: uid,
      phone: input.phone,
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      requestType: input.requestType,
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  )
}

export async function getSupportRequests(): Promise<
  SupportRequestRecord[]
> {
  const uid = firebaseAuth.currentUser?.uid

  if (!uid) {
    return []
  }

  const snapshot = await getDocs(
    query(
      supportRequestsCollection,
      where("userId", "==", uid),
      orderBy("createdAt", "desc")
    )
  )

  return snapshot.docs.map((docSnapshot) => {
    const data = docSnapshot.data()

    return {
      id: docSnapshot.id,
      userId: typeof data.userId === "string" ? data.userId : uid,
      phone: typeof data.phone === "string" ? data.phone : "",
      name: typeof data.name === "string" ? data.name : "",
      email: typeof data.email === "string" ? data.email : "",
      subject: typeof data.subject === "string" ? data.subject : "",
      message: typeof data.message === "string" ? data.message : "",
      requestType:
        data.requestType === "feedback" || data.requestType === "complaint"
          ? data.requestType
          : "complaint",
      status:
        data.status === "pending" ||
        data.status === "in-review" ||
        data.status === "resolved"
          ? data.status
          : "pending",
      createdAt:
        toIsoString(data.createdAt) ?? new Date(0).toISOString(),
      updatedAt: toIsoString(data.updatedAt),
    }
  })
}
