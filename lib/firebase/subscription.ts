import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage"

import {
  firebaseDb,
  firebaseStorage,
} from "@/lib/firebase/client"

export type BillingPeriod =
  | "monthly"
  | "quarterly"
  | "yearly"

export interface FirebasePackagePlan {
  id: string
  planId: string
  planName: string
  monthlyPrice: number | null
  quarterlyPrice: number | null
  yearlyPrice: number | null
  maxPropertyListing: string
  featuredListing: string
  planStatus: string
  planDescription: string
}

export interface UserSubscription {
  planName?: string
  planType?: string
  subscriptionStartDate?: unknown
  subscriptionEndDate?: unknown
  subscriptionStatus?: string
  autoRenew?: boolean
  paymentStatus?: string
  paymentMethod?: string
  totalAmountPaid?: number
  lastPaymentDate?: unknown
  totalPostsAllowed?: number
  postsUsed?: number
  remainingPosts?: number
  featuredPostsAllowed?: number
  featuredPostsUsed?: number
  paymentProofUrl?: string
  paymentRequestId?: string
  priceLine?: string
  requestedAt?: unknown
  updatedAt?: unknown
}

const toNumber = (
  value: unknown
): number | null => {
  return typeof value === "number"
    ? value
    : null
}

export async function getPackagePlans() {
  const snapshot = await getDocs(
    collection(firebaseDb, "packagePlans")
  )

  return snapshot.docs
    .map((item): FirebasePackagePlan => {
      const data = item.data()

      return {
        id: item.id,
        planId:
          typeof data.planId === "string"
            ? data.planId
            : item.id,

        planName:
          typeof data.planName === "string"
            ? data.planName
            : "Plan",

        monthlyPrice: toNumber(data.monthlyPrice),
        quarterlyPrice: toNumber(
          data.quarterlyPrice
        ),
        yearlyPrice: toNumber(data.yearlyPrice),

        maxPropertyListing:
          typeof data.maxPropertyListing ===
          "string"
            ? data.maxPropertyListing
            : "0",

        featuredListing:
          typeof data.featuredListing ===
          "string"
            ? data.featuredListing
            : "0",

        planStatus:
          typeof data.planStatus === "string"
            ? data.planStatus
            : "",

        planDescription:
          typeof data.planDescription ===
          "string"
            ? data.planDescription
            : "",
      }
    })
    .filter((plan) => {
      const status =
        plan.planStatus.trim().toLowerCase()

      return (
        status === "" ||
        status === "active"
      )
    })
}

function readSubscription(
  data: DocumentData | undefined
): UserSubscription | null {
  if (!data) {
    return null
  }

  const value = data.subscription

  if (
    !value ||
    typeof value !== "object"
  ) {
    return null
  }

  return value as UserSubscription
}

export function watchUserSubscription(
  uid: string,
  callback: (
    subscription: UserSubscription | null
  ) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(firebaseDb, "users", uid),
    (snapshot) => {
      callback(
        readSubscription(snapshot.data())
      )
    },
    (error) => {
      onError?.(error)
    }
  )
}

export function getPlanPrice(
  plan: FirebasePackagePlan,
  period: BillingPeriod
) {
  if (period === "monthly") {
    return plan.monthlyPrice ?? 0
  }

  if (period === "quarterly") {
    return plan.quarterlyPrice ?? 0
  }

  return plan.yearlyPrice ?? 0
}

export async function submitSubscriptionRequest({
  uid,
  plan,
  billingPeriod,
  paymentProof,
}: {
  uid: string
  plan: FirebasePackagePlan
  billingPeriod: BillingPeriod
  paymentProof: File
}) {
  /*
   * Generate the Firestore payment request ID before uploading the proof.
   *
   * This keeps the web flow aligned with the working mobile flow:
   *
   * paymentRequest/{paymentRequestId}
   * subscription-payment-proofs/{uid}/{paymentRequestId}_proof.ext
   * users/{uid}.subscription.paymentRequestId
   */
  const paymentRequestRef = doc(
    collection(firebaseDb, "paymentRequest")
  )

  const paymentRequestId =
    paymentRequestRef.id

  const extension =
    paymentProof.name
      .split(".")
      .pop()
      ?.toLowerCase() || "jpg"

  const storagePath =
    `subscription-payment-proofs/${uid}/` +
    `${paymentRequestId}_proof.${extension}`

  const storageRef = ref(
    firebaseStorage,
    storagePath
  )

  await uploadBytes(
    storageRef,
    paymentProof,
    {
      contentType: paymentProof.type,
    }
  )

  const paymentProofUrl =
    await getDownloadURL(storageRef)

  const amount = getPlanPrice(
    plan,
    billingPeriod
  )

  /*
   * paymentRequest uses the same human-readable billing period
   * format already produced by the working mobile application.
   */
  const billingPeriodLabel =
    billingPeriod === "monthly"
      ? "Monthly"
      : billingPeriod === "quarterly"
        ? "Quarterly"
        : "Yearly"

  const priceLine =
    `${billingPeriodLabel}: PKR ${amount}`

  /*
   * This document follows the exact contract expected by the
   * existing Flutter admin payment-request repository/UI.
   */
  const paymentRequest = {
    screenshot: paymentProofUrl,
    userId: uid,
    selectedPlanId: plan.planId,
    planName: plan.planName,
    billingPeriod: billingPeriodLabel,
    priceLine,
    createdAt: serverTimestamp(),
  }

  /*
   * Preserve the existing web subscription structure while adding
   * the request linkage fields used by the working mobile flow.
   */
  const subscription = {
    planName: plan.planName,
    planType: billingPeriod,
    subscriptionStartDate: null,
    subscriptionEndDate: null,
    subscriptionStatus: "in_process",
    autoRenew: false,
    paymentStatus: "pending",
    paymentMethod: "bank_transfer",
    totalAmountPaid: amount,
    lastPaymentDate: null,

    totalPostsAllowed:
      Number.parseInt(
        plan.maxPropertyListing,
        10
      ) || 0,

    postsUsed: 0,

    remainingPosts:
      Number.parseInt(
        plan.maxPropertyListing,
        10
      ) || 0,

    featuredPostsAllowed:
      Number.parseInt(
        plan.featuredListing,
        10
      ) || 0,

    featuredPostsUsed: 0,

    paymentProofUrl,
    paymentRequestId,
    priceLine,

    requestedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  /*
   * Atomically create the admin-visible payment request and update
   * the user's pending subscription.
   *
   * Either both Firestore writes succeed or neither is committed.
   */
  const batch = writeBatch(firebaseDb)

  batch.set(
    paymentRequestRef,
    paymentRequest
  )

  batch.set(
    doc(firebaseDb, "users", uid),
    {
      subscription,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  )

  await batch.commit()

  return subscription
}