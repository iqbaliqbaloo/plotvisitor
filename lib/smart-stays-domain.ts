/**
 * PV_SMART_STAY_MODEL_V1
 * Step 2: additive, versioned public-listing schema for the Smart Stay wizard.
 * No Firebase writes here; the original StayListingDraft and its validator stay unchanged.
 * Never put exact street address, unit number, arrival instructions or host contact
 * details in SmartStayPublicDetails: approved listings are readable by guests.
 */

export type SmartStayType = "entire" | "private" | "hostel"
export type SmartStayPlan = "hourly" | "nightly" | "day24" | "weekly" | "monthly"
export type SmartStayPayment = "online" | "bank" | "cash"

export type SmartStayPhotoRecord = {
  url: string
  room: string
  caption: string
  isCover: boolean
  order: number
}

export type SmartStayPublicDetails = {
  schemaVersion: 2
  accommodationType: SmartStayType
  categoryKey: string
  location: {
    city: string
    area: string
    /** Address is deliberately excluded from the public document. */
  }
  rooms: {
    adults: number
    children: number
    infants: number
    beds: number
    bedrooms: number
    bathrooms: number
    bedTypes: Record<string, number>
    amenities: string[]
    customAmenities: string[]
    /** No private contact details or access codes. */
    privacy: Record<string, string | number>
  }
  highlights: string[]
  photoTour: SmartStayPhotoRecord[]
  pricing: {
    plans: Record<Exclude<SmartStayPlan, "hourly">, boolean> & { hourly?: boolean }
    ratesPkr: Partial<Record<SmartStayPlan, number>>
    cleaningFeePkr: number
    extraGuestFeePkr: number
    refundableDepositPkr: number
    autoBooking?: boolean
    bookingMode: "request" | "instant"
    minNights: number
    advanceMonths: number
    allowSameDay: boolean
    allowFuture?: boolean
    preparationMinutes?: number
    blockedDates: string[]
    checkIn: string
    checkOut: string
    cancellation: "flexible" | "moderate" | "strict"
    rules: { smoking: boolean; parties: boolean; pets: boolean; children: boolean }
    additionalRules: string
    acceptedPayments: SmartStayPayment[]
  }
}

/** Stored under stayPrivateDetails/{listingId}, never merged into the public listing. */
export type SmartStayPrivateDetails = {
  ownerId: string
  address: string
  unitNumber?: string
  arrivalInstructions?: string
  /** Optional precise coordinates, if owner supplies them and rules are reviewed. */
  coordinates?: { latitude: number; longitude: number }
}

function textOk(value: string, maximum: number): boolean {
  return typeof value === "string" && value.trim().length <= maximum
}
function validMoney(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0 && value <= 10000000
}
function fail(message: string): never { throw new Error(message) }

/** Validates the public v2 extension; existing legacy validator remains unchanged. */
export function validateSmartStayPublicDetails(data: SmartStayPublicDetails): void {
  if (data.schemaVersion !== 2) fail("Unsupported Smart Stay schema version.")
  if (!["entire", "private", "hostel"].includes(data.accommodationType)) fail("Select an accommodation type.")
  if (!textOk(data.categoryKey, 80) || data.categoryKey.trim().length < 2) fail("Choose a property category.")
  if (!textOk(data.location.city, 80) || data.location.city.trim().length < 2 ||
      !textOk(data.location.area, 100) || data.location.area.trim().length < 2) fail("Enter a city and area.")
  const r = data.rooms
  for (const [name, value] of Object.entries({ adults:r.adults, children:r.children, infants:r.infants, beds:r.beds, bedrooms:r.bedrooms })) {
    if (!Number.isInteger(value) || value < 0 || value > 100) fail(`Invalid ${name} count.`)
  }
  if (r.adults < 1 || r.beds < 1 || r.bedrooms < 0 || !Number.isFinite(r.bathrooms) || r.bathrooms < 0.5 || r.bathrooms > 50) fail("Check beds, guest capacity and bathrooms.")
  if (Object.keys(r.bedTypes).length > 20 || Object.values(r.bedTypes).some(v=> !Number.isInteger(v) || v < 0 || v > 100)) fail("Invalid bed configuration.")
  if (r.amenities.length > 150 || r.customAmenities.length > 100 ||
      [...r.amenities, ...r.customAmenities].some(a => !textOk(a, 80))) fail("Invalid amenities.")
  if (Object.keys(r.privacy).length > 30 || Object.values(r.privacy).some(v=> typeof v === "string" ? !textOk(v, 200) : !Number.isInteger(v) || v < 0 || v > 50)) fail("Invalid privacy details.")
  if (data.highlights.length > 20 || data.highlights.some(v => !textOk(v, 160))) fail("Invalid property highlights.")
  if (data.photoTour.length < 1 || data.photoTour.length > 100) fail("Add 1–100 property photos.")
  const order = new Set<number>()
  for (const photo of data.photoTour) {
    if (!photo.url.startsWith("https://") || photo.url.length > 2048 || !textOk(photo.room, 80) ||
        !textOk(photo.caption, 300) || !Number.isInteger(photo.order) || photo.order < 0 || order.has(photo.order)) fail("Check photo details and uploaded URLs.")
    order.add(photo.order)
  }
  if (data.photoTour.filter(p => p.isCover).length !== 1) fail("Select exactly one cover photo.")
  const p = data.pricing
  if (p.preparationMinutes!==undefined && (!Number.isInteger(p.preparationMinutes)||p.preparationMinutes<30||p.preparationMinutes>10080)) fail("Invalid preparation gap.")
  if (!["request", "instant"].includes(p.bookingMode) || !["flexible","moderate","strict"].includes(p.cancellation)) fail("Invalid booking preferences.")
  if (!Number.isInteger(p.minNights) || p.minNights < 1 || p.minNights > 365 ||
      !Number.isInteger(p.advanceMonths) || p.advanceMonths < 1 || p.advanceMonths > 12) fail("Invalid availability settings.")
  if (p.blockedDates.length > 730 || p.blockedDates.some(d => !/^\d{4}-\d{2}-\d{2}$/.test(d))) fail("Invalid blocked dates.")
  if (!/^\d{2}:\d{2}$/.test(p.checkIn) || !/^\d{2}:\d{2}$/.test(p.checkOut)) fail("Invalid check-in or check-out time.")
  if (!textOk(p.additionalRules, 700)) fail("Additional rules are too long.")
  if (![p.cleaningFeePkr,p.extraGuestFeePkr,p.refundableDepositPkr].every(validMoney)) fail("Invalid fees.")
  let enabled = 0
  for (const plan of ["hourly", "nightly", "day24", "weekly", "monthly"] as const) {
    if (p.plans[plan]) {
      enabled++
      const rate = p.ratesPkr[plan]
      if (rate === undefined || !validMoney(rate) || rate < (plan === "hourly" ? 1 : 1000)) fail(`Enter a valid ${plan} price.`)
    }
  }
  if (!enabled) fail("Choose at least one rental plan.")
  if (p.acceptedPayments.length === 0 || p.acceptedPayments.some(v => !["online", "bank", "cash"].includes(v))) fail("Choose a supported payment method.")
  for (const value of Object.values(p.rules)) if (typeof value !== "boolean") fail("Invalid house rules.")
}

export function validateSmartStayPrivateDetails(data: SmartStayPrivateDetails): void {
  if (!textOk(data.ownerId, 128) || !data.ownerId.trim()) fail("Missing owner ID.")
  if (!textOk(data.address, 500) || data.address.trim().length < 5) fail("Enter a property address.")
  if (data.unitNumber !== undefined && !textOk(data.unitNumber, 100)) fail("Unit number is too long.")
  if (data.arrivalInstructions !== undefined && !textOk(data.arrivalInstructions, 700)) fail("Arrival instructions are too long.")
  if (data.coordinates && (!Number.isFinite(data.coordinates.latitude) || !Number.isFinite(data.coordinates.longitude) ||
      Math.abs(data.coordinates.latitude) > 90 || Math.abs(data.coordinates.longitude) > 180)) fail("Invalid coordinates.")
}