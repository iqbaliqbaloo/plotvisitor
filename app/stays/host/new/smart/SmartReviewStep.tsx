"use client"

import { useEffect, useState } from "react"
import SmartStaySubmitPanel from "./SmartStaySubmitPanel"
import { AlertTriangle, CheckCircle2, Eye, FileCheck2, Pencil } from "lucide-react"
import GuestListingPreview from "./GuestListingPreview"
import type { SmartLocation } from "./SmartLocationStep"
import type { SmartRoomsData } from "./SmartRoomsStep"
import type { SmartListingCopy } from "./SmartTitleDescriptionStep"
import { validSmartPricing, type SmartPricing } from "./SmartPricingStep"

type Props = {
  accommodationType: "entire" | "private" | "hostel"
  category: string
  location: SmartLocation
  rooms: SmartRoomsData
  listingCopy: SmartListingCopy
  pricing: SmartPricing
  onEdit: (step: number) => void
}

const labels: Record<string, string> = {
  entire: "Entire place", private: "Private room", hostel: "Shared hostel space",
  house: "House", apartment: "Apartment", guesthouse: "Guesthouse",
  farmhouse: "Farmhouse", cottage: "Cottage", other: "Other entire place",
  "house-room": "Room in a house", "apartment-room": "Room in an apartment",
  "guesthouse-room": "Room in a guesthouse", "farmhouse-room": "Room in a farmhouse",
  "other-room": "Other private room", "hostel-dorm": "Hostel dormitory",
  "hostel-building": "Private hostel building", "hostel-other": "Other managed hostel",
}

const planNames = { hourly: "Hourly", nightly: "Nightly", day24: "24-hour", weekly: "Weekly", monthly: "Monthly" } as const
const paymentNames = { online: "Online payment", bank: "Bank transfer", cash: "Pay at property" } as const

export default function SmartReviewStep({ accommodationType, category, location, rooms, listingCopy, pricing, onEdit }: Props) {
  const [photoCount, setPhotoCount] = useState<number | null>(null)
  const [photoError, setPhotoError] = useState(false)
  const [guestPreview, setGuestPreview] = useState(false)

  useEffect(() => {
    let cancelled = false
    const request = indexedDB.open("plotvisitor-smart-stay-photo-tour-v1", 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("draft")) request.result.createObjectStore("draft")
    }
    request.onerror = () => { if (!cancelled) setPhotoError(true) }
    request.onsuccess = () => {
      const db = request.result
      try {
        const tx = db.transaction("draft", "readonly")
        const read = tx.objectStore("draft").get("photo-tour")
        read.onsuccess = () => {
          if (!cancelled) {
            const data = read.result as { photos?: unknown[] } | undefined
            setPhotoCount(Array.isArray(data?.photos) ? data.photos.length : 0)
          }
        }
        read.onerror = () => { if (!cancelled) setPhotoError(true) }
        tx.oncomplete = () => db.close()
        tx.onabort = () => db.close()
      } catch {
        if (!cancelled) setPhotoError(true)
        db.close()
      }
    }
    return () => { cancelled = true }
  }, [])

  const issues: { step: number; message: string }[] = []
  if (!category) issues.push({ step: 2, message: "Choose a property category." })
  if (location.city.trim().length < 2 || location.area.trim().length < 2 || location.address.trim().length < 5)
    issues.push({ step: 3, message: "Complete the city, area and street address." })
  if (rooms.rooms.adults < 1 || rooms.rooms.beds < 1 || rooms.rooms.bathrooms < 0.5)
    issues.push({ step: 4, message: "Review guest capacity, beds and bathrooms." })
  if (accommodationType !== "entire" && (!rooms.privacy.bathroom || !rooms.privacy.entrance || !rooms.privacy.bedroomLock))
    issues.push({ step: 4, message: "Complete the privacy, entrance and bathroom disclosures." })
  if (photoCount === 0) issues.push({ step: 5, message: "Add at least one property photo." })
  if (listingCopy.title.trim().length < 10 || listingCopy.title.trim().length > 80 || listingCopy.description.trim().length < 50 || listingCopy.description.trim().length > 1500)
    issues.push({ step: 6, message: "Add a valid title (10–80) and description (50–1,500 characters)." })
  if (!validSmartPricing(pricing)) issues.push({ step: 7, message: "Check your selected rental plans, prices and fees." })
  if (pricing.acceptedPayments.length === 0) issues.push({ step: 7, message: "Select at least one proposed payment arrangement." })
  if (photoError) issues.push({ step: 5, message: "Photo draft could not be read from this browser." })

  const planRows = (Object.keys(planNames) as Array<keyof typeof planNames>)
    .filter(key => pricing.availability.plans[key])
    .map(key => ({ name: planNames[key], price: pricing.availability.prices[key] }))

  const section = (step: number, title: string, children: React.ReactNode) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" key={step}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#102B4D]">{title}</h2>
        <button type="button" onClick={() => onEdit(step)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#102B4D] hover:border-[#B58A2A]"><Pencil className="size-3.5"/> Edit</button>
      </div>
      {children}
    </section>
  )

  return <div className="space-y-5">
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-[#B58A2A]">Final step · Review</p>
      <h1 className="mt-2 text-2xl font-bold text-[#102B4D] md:text-3xl">Review your short stay listing</h1>
      <p className="mt-2 text-sm text-slate-600">Review your listing details, photos and policies before submitting for admin approval.</p>
    </div>

    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => setGuestPreview(false)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${!guestPreview ? "bg-[#102B4D] text-white" : "border border-slate-200 bg-white text-[#102B4D]"}`}><FileCheck2 className="mr-2 inline size-4"/> Review details</button>
      <button type="button" onClick={() => setGuestPreview(true)} className={`rounded-xl px-4 py-2 text-sm font-semibold ${guestPreview ? "bg-[#102B4D] text-white" : "border border-slate-200 bg-white text-[#102B4D]"}`}><Eye className="mr-2 inline size-4"/> Guest preview</button>
    </div>

    {guestPreview ? (
      <GuestListingPreview
        accommodationType={accommodationType}
        category={category}
        location={location}
        rooms={rooms}
        listingCopy={listingCopy}
        pricing={pricing}
      />
    ) : <>
      {section(1, "Accommodation type", <p className="text-sm text-slate-700">{labels[accommodationType]}</p>)}
      {section(2, "Property category", <p className="text-sm text-slate-700">{labels[category] ?? category}</p>)}
      {section(3, "Location · Private host details", <div className="space-y-1 text-sm text-slate-700"><p>{[location.area, location.city, "Pakistan"].filter(Boolean).join(", ")}</p><p>{location.address}</p>{location.unit && <p>{location.unit}</p>}<p className="mt-2 text-xs text-slate-500">Exact address is for host review only, not the public preview.</p></div>)}
      {section(4, "Rooms, guests & amenities", <div className="space-y-2 text-sm text-slate-700"><p>{rooms.rooms.adults} adults · {rooms.rooms.children} children · {rooms.rooms.bedrooms} bedrooms · {rooms.rooms.beds} beds · {rooms.rooms.bathrooms} bathrooms</p><p>{rooms.amenities.selected.length} amenities selected</p>{accommodationType !== "entire" && <p>Bathroom: {rooms.privacy.bathroom || "Not specified"} · Door lock: {rooms.privacy.bedroomLock || "Not specified"}</p>}</div>)}
      {section(5, "Photo tour", <p className="text-sm text-slate-700">{photoError ? "Photo storage unavailable" : photoCount === null ? "Checking stored photos..." : `${photoCount} locally saved photos`}</p>)}
      {section(6, "Listing title & description", <div className="space-y-2 text-sm text-slate-700"><p className="font-bold">{listingCopy.title || "No title"}</p><p className="line-clamp-3 whitespace-pre-wrap">{listingCopy.description || "No description"}</p></div>)}
      {section(7, "Pricing, availability & policies", <div className="space-y-2 text-sm text-slate-700"><div className="flex flex-wrap gap-2">{planRows.map(plan => <span key={plan.name} className="rounded-lg bg-slate-50 px-3 py-2">{plan.name}: PKR {plan.price || "Not set"}</span>)}</div><p>{pricing.availability.blockedDates.length} blocked dates · {pricing.availability.bookingMode === "instant" ? "Instant booking preference" : "Request to book"}</p><p>Payment preferences: {pricing.acceptedPayments.map(method => paymentNames[method]).join(", ") || "None"}</p><p>Cancellation preference: {pricing.availability.cancellation}</p></div>)}
    </>}

    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="text-base font-bold text-[#102B4D]">Readiness checks</h2>
      {photoCount === null && !photoError && <p className="mt-2 text-sm text-slate-500">Checking browser photo storage...</p>}
      {issues.length ? <div className="mt-3 space-y-2">{issues.map(issue => <div key={`${issue.step}-${issue.message}`} className="flex items-start justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="flex items-start gap-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 size-4 shrink-0"/>{issue.message}</p><button type="button" onClick={() => onEdit(issue.step)} className="shrink-0 text-xs font-bold text-[#102B4D] underline">Fix step {issue.step}</button></div>)}</div> : photoCount !== null && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-emerald-800"><CheckCircle2 className="size-4"/> Basic draft checks passed</p>}
      <p className="mt-3 text-xs leading-5 text-slate-500">These are preliminary client-side checks, not identity verification, licensing checks, photo-content review, or server-side validation.</p>
    </section>

    {/* PV_STEP4D_SUBMIT_UI_V1: disabled-by-default real submission UI. */}
    <SmartStaySubmitPanel
      accommodationType={accommodationType}
      category={category}
      location={location}
      rooms={rooms}
      listingCopy={listingCopy}
      pricing={pricing}
      ready={issues.length === 0 && photoCount !== null && photoCount > 0}
      onEdit={onEdit}
    />
  </div>
}
