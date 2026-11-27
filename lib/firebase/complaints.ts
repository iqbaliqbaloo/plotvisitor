import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  type DocumentData,
  type Timestamp,
  type Unsubscribe,
} from "firebase/firestore"

import { firebaseDb } from "@/lib/firebase/client"

export type ComplaintType =
  | "complaint"
  | "feedback"

export type ComplaintStatus =
  | "pending"
  | "in-review"
  | "resolved"

export interface FirebaseComplaint {
  id: string
  userId: string
  phone: string
  name: string
  email: string
  subject: string
  message: string
  requestType: ComplaintType
  status: ComplaintStatus
  createdAt: Timestamp | null
}

export interface CreateComplaintInput {
  userId: string
  phone: string
  name: string
  email: string
  subject: string
  message: string
  requestType: ComplaintType
}

const readString = (
  value: unknown,
  fallback = ""
) => {
  return typeof value === "string"
    ? value
    : fallback
}

const readStatus = (
  value: unknown
): ComplaintStatus => {
  if (
    value === "pending" ||
    value === "in-review" ||
    value === "resolved"
  ) {
    return value
  }

  return "pending"
}

const readRequestType = (
  value: unknown
): ComplaintType => {
  return value === "feedback"
    ? "feedback"
    : "complaint"
}

const mapComplaint = (
  id: string,
  data: DocumentData
): FirebaseComplaint => {
  return {
    id,
    userId: readString(data.userId),
    phone: readString(data.phone),
    name: readString(data.name),
    email: readString(data.email),
    subject: readString(data.subject),
    message: readString(data.message),
    requestType: readRequestType(
      data.requestType
    ),
    status: readStatus(data.status),

    createdAt:
      data.createdAt &&
      typeof data.createdAt.toDate ===
        "function"
        ? (data.createdAt as Timestamp)
        : null,
  }
}

export async function createComplaint(
  input: CreateComplaintInput
) {
  return addDoc(
    collection(
      firebaseDb,
      "complaints"
    ),
    {
      userId: input.userId,
      phone: input.phone.trim(),
      name: input.name.trim(),
      email: input.email.trim(),
      subject: input.subject,
      message: input.message.trim(),
      requestType:
        input.requestType,
      status: "pending",
      createdAt:
        serverTimestamp(),
    }
  )
}

export function watchUserComplaints(
  uid: string,
  callback: (
    complaints: FirebaseComplaint[]
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const complaintsQuery = query(
    collection(
      firebaseDb,
      "complaints"
    ),
    where(
      "userId",
      "==",
      uid
    )
  )

  return onSnapshot(
    complaintsQuery,
    (snapshot) => {
      const complaints =
        snapshot.docs.map(
          (item) =>
            mapComplaint(
              item.id,
              item.data()
            )
        )

      complaints.sort(
        (a, b) => {
          const aTime =
            a.createdAt
              ?.toMillis() ?? 0

          const bTime =
            b.createdAt
              ?.toMillis() ?? 0

          return bTime - aTime
        }
      )

      callback(complaints)
    },
    (error) => {
      onError?.(error)
    }
  )
}