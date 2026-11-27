import {
  getFunctions,
  httpsCallable,
} from "firebase/functions"

import app from "@/lib/firebase/client"

const firebaseFunctions = getFunctions(
  app,
  "us-central1"
)

export interface SubscriptionReminderStats {
  scannedUsers: number
  eligibleUsers: number
  notificationsWritten: number
  pushAttempted: number
  pushSent: number
  pushFailed: number
}

export interface SubscriptionReminderResponse {
  message: string
  stats: SubscriptionReminderStats
}

export interface PropertyExpiryStats {
  scannedApprovedListings: number
  expiredListings: number
}

export interface PropertyExpiryResponse {
  message: string
  stats: PropertyExpiryStats
}

export async function runSubscriptionExpiryReminderNow() {
  const callable = httpsCallable<
    Record<string, never>,
    SubscriptionReminderResponse
  >(
    firebaseFunctions,
    "runSubscriptionExpiryReminderNow"
  )

  const result = await callable({})

  return result.data
}

export async function runPropertyListingExpiryNow() {
  const callable = httpsCallable<
    Record<string, never>,
    PropertyExpiryResponse
  >(
    firebaseFunctions,
    "runPropertyListingExpiryNow"
  )

  const result = await callable({})

  return result.data
}

export interface PlotVisitorAiProperty {
  id: string
  [key: string]: unknown
}

export interface PlotVisitorAiResponse {
  answer: string
  properties: PlotVisitorAiProperty[]
}

export interface PlotVisitorAiHistoryMessage {
  role: "user" | "assistant"
  content: string
}

export async function askPlotVisitorAi(
  message: string,
  history: PlotVisitorAiHistoryMessage[] = []
): Promise<PlotVisitorAiResponse> {
  const functions = getFunctions(app, "us-central1")

  const callable = httpsCallable<
    {
      message: string
      history: PlotVisitorAiHistoryMessage[]
    },
    PlotVisitorAiResponse
  >(functions, "plotVisitorAiChat")

  const result = await callable({
    message,
    history: history.slice(-8),
  })

  return result.data
}

export async function requestSignupOtp(email: string) {
  return (await httpsCallable<{email: string}, {challengeId: string}>(firebaseFunctions, "requestSignupOtpV2")({email})).data
}
export async function verifySignupOtp(email: string, challengeId: string, code: string) {
  return (await httpsCallable<{email: string; challengeId: string; code: string}, {verified: boolean; grant: string}>(firebaseFunctions, "verifySignupOtpV2")({email, challengeId, code})).data
}
export async function claimSignupOtp(grant: string) {
  return (await httpsCallable<{grant: string}, {verified: boolean}>(firebaseFunctions, "claimSignupOtpV2")({grant})).data
}
