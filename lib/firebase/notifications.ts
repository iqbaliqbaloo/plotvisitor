import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  firebaseDb,
} from "@/lib/firebase/client"

export type FirebaseNotificationType =
  | "property"
  | "project"
  | "chat"
  | "dealer"
  | "account"
  | "system"

export interface FirebaseNotification {
  id: string

  type: FirebaseNotificationType

  title: string

  message: string

  createdAt: string

  href?: string

  isRead: boolean

  sourceAdminId?: string

  sourceAdminRecordId?: string
}

function readString(
  value: unknown,
  fallback = ""
) {
  return typeof value === "string"
    ? value
    : fallback
}

function timestampToIso(
  value: unknown
): string {
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof (
      value as {
        toDate?: unknown
      }
    ).toDate === "function"
  ) {
    return (
      value as {
        toDate: () => Date
      }
    )
      .toDate()
      .toISOString()
  }

  if (
    value instanceof Date
  ) {
    return value.toISOString()
  }

  if (
    typeof value === "string"
  ) {
    const parsed =
      new Date(value)

    if (
      !Number.isNaN(
        parsed.getTime()
      )
    ) {
      return parsed.toISOString()
    }
  }

  return new Date(0).toISOString()
}

function normalizeType(
  data: DocumentData
): FirebaseNotificationType {
  const raw =
    readString(
      data.type ??
        data.notificationType
    )
      .trim()
      .toLowerCase()

  if (
    raw.includes(
      "property"
    )
  ) {
    return "property"
  }

  if (
    raw.includes(
      "project"
    )
  ) {
    return "project"
  }

  if (
    raw.includes(
      "chat"
    ) ||
    raw.includes(
      "message"
    )
  ) {
    return "chat"
  }

  if (
    raw.includes(
      "dealer"
    ) ||
    raw.includes(
      "agent"
    )
  ) {
    return "dealer"
  }

  if (
    raw.includes(
      "subscription"
    ) ||
    raw.includes(
      "account"
    ) ||
    raw.includes(
      "payment"
    )
  ) {
    return "account"
  }

  return "system"
}

function getNotificationHref(
  data: DocumentData
): string | undefined {
  const explicitHref =
    readString(
      data.href ??
        data.route ??
        data.url
    ).trim()

  if (
    explicitHref
  ) {
    if (
      explicitHref.startsWith("/") &&
      !explicitHref.startsWith("//") &&
      !/[\u0000-\u0020\u007f\\]/.test(explicitHref)
    ) {
      return explicitHref
    }
  }

  const type =
    normalizeType(
      data
    )

  if (
    type === "property"
  ) {
    const propertyId =
      readString(
        data.propertyId
      )

    return propertyId
      ? `/portal/properties/${propertyId}`
      : "/portal/properties"
  }

  if (
    type === "project"
  ) {
    const projectId =
      readString(
        data.projectId
      )

    return projectId
      ? `/portal/projects/${projectId}`
      : "/portal/projects"
  }

  if (
    type === "chat"
  ) {
    return "/portal/chats"
  }

  if (
    type === "dealer"
  ) {
    const dealerId =
      readString(
        data.dealerId
      )

    return dealerId
      ? `/portal/dealers/${dealerId}`
      : "/portal/dealers"
  }

  if (
    type === "account"
  ) {
    return "/portal/account"
  }

  return undefined
}

function mapNotification(
  id: string,
  data: DocumentData
): FirebaseNotification {
  return {
    id,

    type:
      normalizeType(
        data
      ),

    title:
      readString(
        data.title,
        "Notification"
      ),

    message:
      readString(
        data.message ??
          data.body ??
          data.description
      ),

    createdAt:
      timestampToIso(
        data.createdAt
      ),

    href:
      getNotificationHref(
        data
      ),

    isRead:
      data.isRead === true,

    sourceAdminId:
      readString(
        data.sourceAdminId
      ),

    sourceAdminRecordId:
      readString(
        data.sourceAdminRecordId
      ),
  }
}

function notificationsCollection(
  uid: string
) {
  return collection(
    firebaseDb,
    "users",
    uid,
    "inAppNotifications"
  )
}

export function watchUserNotifications(
  uid: string,
  callback: (
    notifications:
      FirebaseNotification[]
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  if (
    !uid
  ) {
    callback([])

    return () => {}
  }

  const notificationsQuery =
    query(
      notificationsCollection(
        uid
      ),
      orderBy(
        "createdAt",
        "desc"
      )
    )

  return onSnapshot(
    notificationsQuery,

    (
      snapshot
    ) => {
      callback(
        snapshot.docs.map(
          (
            item
          ) =>
            mapNotification(
              item.id,
              item.data()
            )
        )
      )
    },

    (
      error
    ) => {
      console.error(
        "watchUserNotifications failed:",
        error
      )

      onError?.(
        error
      )
    }
  )
}

export async function markNotificationAsRead(
  uid: string,
  notificationId: string
) {
  if (
    !uid ||
    !notificationId
  ) {
    return
  }

  await updateDoc(
    doc(
      firebaseDb,
      "users",
      uid,
      "inAppNotifications",
      notificationId
    ),

    {
      isRead: true,
    }
  )
}

export async function markAllNotificationsAsRead(
  uid: string,
  notifications:
    FirebaseNotification[]
) {
  if (
    !uid
  ) {
    return
  }

  const unread =
    notifications.filter(
      (
        notification
      ) =>
        !notification.isRead
    )

  if (
    unread.length ===
    0
  ) {
    return
  }

  const batch =
    writeBatch(
      firebaseDb
    )

  unread.forEach(
    (
      notification
    ) => {
      batch.update(
        doc(
          firebaseDb,
          "users",
          uid,
          "inAppNotifications",
          notification.id
        ),

        {
          isRead:
            true,
        }
      )
    }
  )

  await batch.commit()
}