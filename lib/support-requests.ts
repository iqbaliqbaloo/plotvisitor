export type SupportRequestType = "complaint" | "feedback"

export type SupportRequestStatus = "pending" | "in-review" | "resolved"

export type StoredSupportRequest = {
  id: string
  phone: string
  name: string
  email: string
  subject: string
  message: string
  requestType: SupportRequestType
  status: SupportRequestStatus
  createdAt: string
}

export type NewSupportRequest = Omit<
  StoredSupportRequest,
  "id" | "status" | "createdAt"
>

// NEW: Shared storage key used by the Support and My Complaints pages.
const SUPPORT_REQUESTS_STORAGE_KEY = "plotvisitor-support-requests"

// NEW: Safely reads all support requests saved in the current browser.
export const getSupportRequests = (): StoredSupportRequest[] => {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const storedRequests = window.localStorage.getItem(
      SUPPORT_REQUESTS_STORAGE_KEY
    )

    if (!storedRequests) {
      return []
    }

    const parsedRequests = JSON.parse(storedRequests)

    return Array.isArray(parsedRequests) ? parsedRequests : []
  } catch {
    return []
  }
}

// NEW: Creates and persists a support request.
export const saveSupportRequest = (
  request: NewSupportRequest
): StoredSupportRequest => {
  const supportRequest: StoredSupportRequest = {
    ...request,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  }

  const currentRequests = getSupportRequests()

  window.localStorage.setItem(
    SUPPORT_REQUESTS_STORAGE_KEY,
    JSON.stringify([supportRequest, ...currentRequests])
  )

  return supportRequest
}