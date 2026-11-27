import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import { firebaseDb } from "@/lib/firebase/client"
import type { Dealer } from "@/lib/data/dealers"

function readString(
  value: unknown,
  fallback = ""
) {
  return typeof value === "string"
    ? value
    : fallback
}

function readNumber(
  value: unknown
) {
  return typeof value === "number"
    ? value
    : 0
}

function timestampToDate(
  value: unknown
) {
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
      .slice(0, 10)
  }

  return ""
}

function isDealerDocument(
  data: DocumentData
) {
  const role =
    readString(
      data.role
    )
      .trim()
      .toLowerCase()

  const realEstateName =
    readString(
      data.realEstateName
    ).trim()

  return (
    role === "dealer" ||
    role === "agent" ||
    role === "agency" ||
    realEstateName.length > 0
  )
}

function mapDealer(
  id: string,
  data: DocumentData
): Dealer {
  const subscription =
    data.subscription &&
    typeof data.subscription === "object"
      ? data.subscription
      : {}

  const realEstateName =
    readString(
      data.realEstateName
    ).trim()

  const fullName =
    readString(
      data.fullName,
      "Dealer"
    ).trim()

  const featuredPostsAllowed =
    readNumber(
      subscription.featuredPostsAllowed
    )

  const featuredPostsUsed =
    readNumber(
      subscription.featuredPostsUsed
    )

  const subscriptionStatus =
    readString(
      subscription.subscriptionStatus
    )

  const planName =
    readString(
      subscription.planName
    )

  const isPremium =
    subscriptionStatus
      .trim()
      .toLowerCase() ===
      "active" &&
    (
      featuredPostsAllowed > 0 ||
      !["", "basic"].includes(
        planName
          .trim()
          .toLowerCase()
      )
    )

  return {
    id,

    name:
      realEstateName ||
      fullName,

    city:
      readString(
        data.city
      ),

    phone:
      readString(
        data.phoneNumber
      ),

    memberSince:
      timestampToDate(
        data.createdAt
      ),

    isPremium,

    propertiesCount: 0,

    image:
      readString(
        data.realEstateLogo ??
          data.profileImage
      ),

    email:
      readString(
        data.email
      ),

    role:
      readString(
        data.role
      ),

    verificationStatus:
      readString(
        data.verificationStatus
      ),

    accountStatus:
      readString(
        data.accountStatus
      ),

    realEstateName,

    realEstateLogo:
      readString(
        data.realEstateLogo
      ),

    featuredPostsAllowed,
    featuredPostsUsed,
    subscriptionStatus,
    planName,
  }
}

export function watchDealers(
  callback: (
    dealers: Dealer[]
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  const usersQuery =
    query(
      collection(
        firebaseDb,
        "publicDealers"
      )
    )

  return onSnapshot(
    usersQuery,

    (snapshot) => {
      if (process.env.NODE_ENV === "development") {
        console.info(
          "[PlotVisitor Dealers] Documents received:",
          snapshot.size
        )
      }

      const dealers =
        snapshot.docs
          .filter(
            (item) => {
              const data =
                item.data()

              if (
                readString(
                  data.accountStatus
                )
                  .trim()
                  .toLowerCase() ===
                "inactive"
              ) {
                return false
              }

              return isDealerDocument(
                data
              )
            }
          )
          .map(
            (item) =>
              mapDealer(
                item.id,
                item.data()
              )
          )

      if (process.env.NODE_ENV === "development") {
        console.info(
          "[PlotVisitor Dealers] Profiles after filtering:",
          dealers.length
        )
      }

      callback(dealers)
    },

    (error) => {
      onError?.(
        error
      )
    }
  )
}

export async function getDealerById(
  id: string
): Promise<Dealer | null> {
  if (!id) {
    return null
  }

  const snapshot =
    await getDoc(
      doc(
        firebaseDb,
        "publicDealers",
        id
      )
    )

  if (!snapshot.exists()) {
    return null
  }

  const data =
    snapshot.data()

  if (
    !isDealerDocument(
      data
    )
  ) {
    return null
  }

  return mapDealer(
    snapshot.id,
    data
  )
}
