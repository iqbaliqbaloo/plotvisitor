/** PV_SMART_STAY_MODEL_V1: Optional structured details for the new 8-step wizard. */
import type { SmartStayPublicDetails } from "@/lib/smart-stays-domain"
/** Pure Stays business rules shared by UI and Firebase adapters. */
import type { Amenity, StayCategory } from "@/lib/stays-demo"

export type StayReviewStatus = "pending" | "approved" | "rejected"
export type StayBathroomAccess = "Private" | "Shared" | "Not applicable"
export type StayRequestStatus = "pending" | "declined" | "cancelled"

export interface StayListing {
  /** Optional on legacy listings; version 2 on Smart Stay submissions. */
  smartStay?: SmartStayPublicDetails
  id: string
  ownerId: string
  title: string
  description: string
  city: "Lahore"
  area: string
  category: StayCategory
  nightlyRatePkr: number
  bedrooms: number
  bathrooms: number
  maxGuests: number
  /** Optional for previously created stay records; required for new submissions. */
  bathroomAccess?: StayBathroomAccess
  reviewNote?: string
  reviewedBy?: string
  reviewedAt?: unknown
  amenities: Amenity[]
  imageUrls: string[]
  approvalStatus: StayReviewStatus
  createdAt?: unknown
  updatedAt?: unknown
}

export interface StayRequest {
  id: string
  stayId: string
  stayTitle: string
  ownerId: string
  guestId: string
  checkIn: string
  checkOut: string
  guestCount: number
  message: string
  status: StayRequestStatus
  createdAt?: unknown
  updatedAt?: unknown
}

export type StayListingDraft = Pick<StayListing,
  "title" | "description" | "city" | "area" | "category" | "nightlyRatePkr" |
  "bedrooms" | "bathrooms" | "maxGuests" | "amenities" | "imageUrls"> & { bathroomAccess: StayBathroomAccess }

export const staysFirebaseEnabled = process.env.NEXT_PUBLIC_STAYS_DATA_MODE === "firebase"

export function utcDay(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const parsed = Date.parse(`${value}T00:00:00.000Z`)
  return Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === value ? parsed : NaN
}

export function validateStayDates(checkIn: string, checkOut: string, now = new Date()): number {
  const start = utcDay(checkIn)
  const end = utcDay(checkOut)
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  if (!Number.isFinite(start) || !Number.isFinite(end)) throw new Error("Please select valid check-in and check-out dates.")
  if (start < today) throw new Error("Check-in cannot be in the past.")
  const nights = (end - start) / 86400000
  if (nights < 1 || nights > 30) throw new Error("Choose a stay from 1 to 30 nights.")
  if ((start - today) / 86400000 > 365) throw new Error("Bookings can be requested up to a year ahead.")
  return nights
}

export function validateStayDraft(draft: StayListingDraft): void {
  if (draft.title.trim().length < 12 || draft.title.trim().length > 100) throw new Error("Enter a title between 12 and 100 characters.")
  if (draft.description.trim().length < 40 || draft.description.trim().length > 1500) throw new Error("Describe the accommodation in 40–1,500 characters.")
  if (draft.city !== "Lahore" || draft.area.trim().length < 3 || draft.area.trim().length > 80) throw new Error("Enter a valid Lahore neighborhood.")
  if (!["Apartment", "Entire home", "Private room", "Single room", "Guesthouse"].includes(draft.category)) throw new Error("Select a valid stay type.")
  if (!["Private", "Shared", "Not applicable"].includes(draft.bathroomAccess)) throw new Error("Select a valid bathroom arrangement.")
  if ((draft.category === "Single room" || draft.category === "Private room") && draft.bathroomAccess === "Not applicable") throw new Error("Choose a private or shared bathroom for a room listing.")
  if (draft.category === "Single room" && (draft.bedrooms !== 1 || draft.maxGuests > 2)) throw new Error("A single room must have 1 bedroom and accommodate at most 2 guests.")
  if (!Number.isInteger(draft.nightlyRatePkr) || draft.nightlyRatePkr < 1000 || draft.nightlyRatePkr > 1000000) throw new Error("Nightly price must be between PKR 1,000 and PKR 1,000,000.")
  if (!Number.isInteger(draft.bedrooms) || draft.bedrooms < 1 || draft.bedrooms > 20 || !Number.isInteger(draft.bathrooms) || draft.bathrooms < 1 || draft.bathrooms > 20) throw new Error("Enter valid bedroom and bathroom counts.")
  if (!Number.isInteger(draft.maxGuests) || draft.maxGuests < 1 || draft.maxGuests > 30) throw new Error("Guest capacity must be 1–30.")
  if (draft.imageUrls.length < 1 || draft.imageUrls.length > 8 || draft.imageUrls.some((url) => !url.startsWith("https://"))) throw new Error("Upload at least one accommodation photo (maximum 8).")
}
