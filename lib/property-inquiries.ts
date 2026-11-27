const PROPERTY_INQUIRIES_KEY = "plotvisitor-property-inquiries"

export const PROPERTY_INQUIRIES_EVENT =
  "property-inquiries-change"

export type PropertyInquiryAction =
  | "Call"
  | "SMS"
  | "Chat"
  | "WhatsApp"

export interface PropertyInquiry {
  id: string
  propertySlug: string
  action: PropertyInquiryAction
  createdAt: string
}

const isPropertyInquiry = (
  value: unknown
): value is PropertyInquiry => {
  if (!value || typeof value !== "object") {
    return false
  }

  const inquiry = value as Partial<PropertyInquiry>

  return (
    typeof inquiry.id === "string" &&
    typeof inquiry.propertySlug === "string" &&
    typeof inquiry.createdAt === "string" &&
    ["Call", "SMS", "Chat", "WhatsApp"].includes(
      inquiry.action ?? ""
    )
  )
}

export const getPropertyInquiries = (): PropertyInquiry[] => {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const storedInquiries = window.localStorage.getItem(
      PROPERTY_INQUIRIES_KEY
    )

    if (!storedInquiries) {
      return []
    }

    const parsedInquiries: unknown =
      JSON.parse(storedInquiries)

    if (!Array.isArray(parsedInquiries)) {
      return []
    }

    return parsedInquiries.filter(isPropertyInquiry)
  } catch {
    return []
  }
}

export const addPropertyInquiry = (
  propertySlug: string,
  action: PropertyInquiryAction
) => {
  if (typeof window === "undefined") {
    return
  }

  const currentInquiries = getPropertyInquiries()

  const inquiry: PropertyInquiry = {
    id: `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}`,
    propertySlug,
    action,
    createdAt: new Date().toISOString(),
  }

  const updatedInquiries = [
    inquiry,
    ...currentInquiries,
  ].slice(0, 50)

  window.localStorage.setItem(
    PROPERTY_INQUIRIES_KEY,
    JSON.stringify(updatedInquiries)
  )

  window.dispatchEvent(
    new Event(PROPERTY_INQUIRIES_EVENT)
  )
}