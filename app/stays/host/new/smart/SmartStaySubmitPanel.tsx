"use client"

/** PV_STEP4D_SUBMIT_UI_V1
 * Firebase submission remains OFF until deployed rules have passed tests and
 * the owner explicitly enables NEXT_PUBLIC_SMART_STAY_SUBMISSION_ENABLED=true.
 * Never send exact address or arrival details in the public stayListings doc.
 */
import { useRef, useState } from "react"
import { AlertTriangle, CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react"
import { firebaseAuth } from "@/lib/firebase/client"
import { newSmartStaySubmissionId, submitSmartStayPending, uploadSmartStayTourPhotos, type SmartStaySubmissionDraft } from "@/lib/firebase/smart-stays"
import { readSmartStayLocalPhotos } from "@/lib/smart-stay-photo-bridge"
import type { SmartStayPrivateDetails, SmartStayPublicDetails, SmartStayPlan } from "@/lib/smart-stays-domain"
import type { SmartLocation } from "./SmartLocationStep"
import type { SmartRoomsData } from "./SmartRoomsStep"
import type { SmartListingCopy } from "./SmartTitleDescriptionStep"
import type { SmartPricing } from "./SmartPricingStep"

const ENABLED = process.env.NEXT_PUBLIC_SMART_STAY_SUBMISSION_ENABLED === "true"
const SUBMISSION_KEY = "plotvisitor-smart-stay-submission-v1"

type Props = {
  accommodationType: "entire" | "private" | "hostel"
  category: string
  location: SmartLocation
  rooms: SmartRoomsData
  listingCopy: SmartListingCopy
  pricing: SmartPricing
  ready: boolean
  onEdit: (step: number) => void
}

const PLANS: SmartStayPlan[] = ["hourly", "nightly", "day24", "weekly", "monthly"]

function amount(value: string): number {
  const result = value.trim() ? Number(value) : 0
  if (!Number.isSafeInteger(result) || result < 0) throw new Error("Use whole-PKR amounts for prices and fees before submitting.")
  return result
}

function assembleDraft(input: Omit<Props, "ready" | "onEdit">, photoTour: SmartStayPublicDetails["photoTour"], ownerId: string): {
  draft: SmartStaySubmissionDraft
  privateDetails: SmartStayPrivateDetails
} {
  const { accommodationType, category, location, rooms, listingCopy, pricing } = input
  const a = pricing.availability
  const rates: Partial<Record<SmartStayPlan, number>> = {}
  for (const key of PLANS) if (a.plans[key]) rates[key] = amount(a.prices[key])
  const baseNight = a.plans.nightly ? rates.nightly : a.plans.day24 ? rates.day24 :
    a.plans.weekly ? Math.ceil((rates.weekly ?? 0) / 7) : a.plans.monthly ? Math.ceil((rates.monthly ?? 0) / 30) : Math.ceil((rates.hourly ?? 0) * 24)
  if (!baseNight || baseNight < 1000 || baseNight > 1000000) {
    throw new Error("The current catalog requires a nightly equivalent of PKR 1,000–1,000,000. Update rates in Step 7.")
  }
  const categoryLegacy: SmartStaySubmissionDraft["category"] = accommodationType === "private" ? "Private room" :
    accommodationType === "hostel" ? "Guesthouse" : category === "apartment" ? "Apartment" :
    category === "guesthouse" ? "Guesthouse" : "Entire home"
  const bathroomAccess = accommodationType === "entire" ? "Not applicable" :
    rooms.privacy.bathroom.toLowerCase().includes("shared") ? "Shared" : "Private"
  const publicDetails: SmartStayPublicDetails = {
    schemaVersion: 2,
    accommodationType,
    categoryKey: category,
    location: { city: location.city.trim(), area: location.area.trim() },
    rooms: {
      adults: rooms.rooms.adults,
      children: rooms.rooms.children,
      infants: rooms.rooms.infants,
      beds: rooms.rooms.beds,
      bedrooms: rooms.rooms.bedrooms,
      bathrooms: rooms.rooms.bathrooms,
      bedTypes: { ...rooms.bedTypes },
      amenities: [...rooms.amenities.selected],
      customAmenities: [...rooms.amenities.custom],
      privacy: { ...rooms.privacy },
    },
    highlights: [...listingCopy.highlights],
    photoTour,
    pricing: {
      plans: { ...a.plans },
      ratesPkr: rates,
      cleaningFeePkr: amount(pricing.cleaningFee),
      extraGuestFeePkr: amount(pricing.extraGuestFee),
      refundableDepositPkr: amount(pricing.refundableDeposit),
      bookingMode: a.bookingMode,
      autoBooking: a.bookingMode === "instant",
      minNights: 1,
      advanceMonths: a.advanceMonths,
      allowSameDay: a.allowSameDay,
      allowFuture: a.allowFuture !== false,
      preparationMinutes: a.preparationMinutes ?? 30,
      blockedDates: [...a.blockedDates],
      checkIn: a.checkIn,
      checkOut: a.checkOut,
      cancellation: a.cancellation,
      rules: { ...a.rules },
      additionalRules: pricing.additionalRules,
      acceptedPayments: [...pricing.acceptedPayments],
    },
  }
  const draft: SmartStaySubmissionDraft = {
    title: listingCopy.title.trim(),
    description: listingCopy.description.trim(),
    city: location.city.trim(),
    area: location.area.trim(),
    category: categoryLegacy,
    nightlyRatePkr: baseNight,
    bedrooms: Math.max(1, rooms.rooms.bedrooms),
    bathrooms: Math.max(1, Math.ceil(rooms.rooms.bathrooms)),
    maxGuests: rooms.rooms.adults + rooms.rooms.children,
    bathroomAccess,
    amenities: [], // Legacy catalog supports a limited enum; complete amenities are in smartStay.rooms.
    imageUrls: photoTour.map(photo => photo.url),
    smartStay: publicDetails,
  }
  const privateDetails: SmartStayPrivateDetails = {
    ownerId,
    address: location.address.trim(),
    ...(location.unit.trim() ? { unitNumber: location.unit.trim() } : {}),
    ...(pricing.arrivalInstructions.trim() ? { arrivalInstructions: pricing.arrivalInstructions.trim() } : {}),
  }
  return { draft, privateDetails }
}

export default function SmartStaySubmitPanel(props: Props) {
  const [agreed, setAgreed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState("")
  const [error, setError] = useState("")
  const [successId, setSuccessId] = useState("")
  const lock = useRef(false)

  async function submit() {
    if (lock.current || !props.ready || !agreed || !ENABLED || successId) return
    lock.current = true
    setBusy(true)
    setError("")
    try {
      const owner = firebaseAuth.currentUser
      if (!owner) throw new Error("Please sign in to your owner account before submitting.")
      const photos = await readSmartStayLocalPhotos()
      const prior = localStorage.getItem(SUBMISSION_KEY)
      const saved = prior ? JSON.parse(prior) as { ownerId?: string; listingId?: string; status?: string } : null
      if (saved?.status === "pending") throw new Error(`This draft was already submitted. Listing ID: ${saved.listingId ?? "unknown"}`)
      // The same owner can reuse an in-progress ID. Never silently reuse another owner's submission.
      const listingId = saved?.ownerId === owner.uid && saved.listingId ? saved.listingId : newSmartStaySubmissionId()
      localStorage.setItem(SUBMISSION_KEY, JSON.stringify({ ownerId: owner.uid, listingId, status: "uploading" }))
      setProgress(`Uploading 0 of ${photos.length} photos`)
      const photoTour = await uploadSmartStayTourPhotos(listingId, photos, (done, total) => setProgress(`Uploading ${done} of ${total} photos`))
      const { draft, privateDetails } = assembleDraft(props, photoTour, owner.uid)
      setProgress("Submitting listing for admin review...")
      const id = await submitSmartStayPending(listingId, draft, privateDetails)
      localStorage.setItem(SUBMISSION_KEY, JSON.stringify({ ownerId: owner.uid, listingId: id, status: "pending" }))
      setSuccessId(id)
      setProgress("")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Submission failed. Your local draft has not been removed.")
      setProgress("")
    } finally {
      setBusy(false)
      lock.current = false
    }
  }

  return <section className="rounded-2xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 sm:p-6">
    <div className="flex items-start gap-3">
      <ShieldCheck className="mt-0.5 size-6 shrink-0 text-[#B58A2A]" />
      <div>
        <h2 className="text-lg font-bold text-[#102B4D]">Submit your listing for admin approval</h2>
        <p className="mt-1 text-sm leading-6 text-slate-700">Photos and listing details are checked before submission. Your exact address stays in a separate private record. A submitted property remains pending until admin approval.</p>
      </div>
    </div>
    {!ENABLED && <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mr-2 inline size-4"/>Firebase submission is temporarily disabled until security rules pass tests and are deployed with approval. Your saved draft is safe.</p>}
    {successId ? <div role="status" className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"><CheckCircle2 className="mr-2 inline size-4"/>Submitted for review. Reference: <strong>{successId}</strong>. It is not yet published.</div> : <>
      <label className="mt-4 flex items-start gap-3 text-sm text-[#102B4D]">
        <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} disabled={busy || !ENABLED} className="mt-1 accent-[#B58A2A]" />
        <span>I confirm that all property details, photos and prices are accurate and agree to send this listing to Plot Visitor for admin review.</span>
      </label>
      <button type="button" onClick={() => void submit()} disabled={!ENABLED || !props.ready || !agreed || busy} className="pv-primary-button mt-4 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">
        {busy ? <Loader2 className="size-4 animate-spin"/> : <Send className="size-4"/>}
        {busy ? "Submitting..." : "Submit for Approval"}
      </button>
      {!props.ready && <p className="mt-3 text-xs text-amber-900">Complete the readiness checks above before submission. Use the Edit links to fix missing details.</p>}
      {progress && <p role="status" className="mt-3 text-sm text-[#102B4D]">{progress}</p>}
      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    </>}
    <p className="mt-3 text-xs text-slate-600">Your local draft is not deleted when you submit. Submitting a listing does not collect payments or confirm reservations.</p>
  </section>
}