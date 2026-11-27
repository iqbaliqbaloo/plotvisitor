"use client"

import Link from "next/link"
import { validRoomsGuests } from "@/components/short-stay/RoomsGuests"
import SmartReviewStep from "./SmartReviewStep"
import SmartPricingStep, { defaultSmartPricing, restoreSmartPricing, validSmartPricing, type SmartPricing } from "./SmartPricingStep"
import SmartTitleDescriptionStep, { emptySmartListingCopy, restoreSmartListingCopy, suggestedListingCopy, type SmartListingCopy } from "./SmartTitleDescriptionStep"
import SmartPhotoTourStep, { clearSmartPhotoTour } from "./SmartPhotoTourStep"
import SmartRoomsStep, { defaultSmartRooms, restoreSmartRooms, type SmartRoomsData } from "./SmartRoomsStep"
import SmartLocationStep, {
  emptySmartLocation,
  restoreSmartLocation,
  type SmartLocation,
} from "./SmartLocationStep"
import { useEffect, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  DoorOpen,
  House,
  RotateCcw,
  UsersRound,
} from "lucide-react"

type AccommodationType = "entire" | "private" | "hostel"
type SaveStatus = "loading" | "saving" | "saved"

type SavedDraft = {
  version: 1
  step: number
  accommodationType: AccommodationType
  propertyCategory?: string
  maxReached?: number
  location?: SmartLocation
  roomsDetails?: SmartRoomsData
  listingCopy?: SmartListingCopy
  pricingDetails?: SmartPricing
}

const STORAGE_KEY = "plotvisitor-smart-stay-draft-v1"

const steps = [
  "Accommodation",
  "Property Category",
  "Location",
  "Rooms & Amenities",
  "Photo Tour",
  "Description",
  "Pricing & Rules",
  "Review & Finish",
]

const options = [
  {
    value: "entire" as const,
    title: "An entire place",
    description: "Guests have the whole place to themselves.",
    icon: House,
  },
  {
    value: "private" as const,
    title: "A room",
    description:
      "Guests have their own room in a home, plus access to shared spaces.",
    icon: DoorOpen,
  },
  {
    value: "hostel" as const,
    title: "A shared room in a hostel",
    description:
      "Guests sleep in a shared room in a professionally managed hostel with staff onsite 24/7.",
    icon: UsersRound,
  },
]

type CategoryOption = {
  id: string
  title: string
  description: string
}

const categoryOptions: Record<AccommodationType, CategoryOption[]> = {
  entire: [
    { id: "house", title: "House", description: "An entire house, villa or bungalow." },
    { id: "apartment", title: "Apartment", description: "A complete apartment, flat or penthouse." },
    { id: "guesthouse", title: "Guesthouse", description: "An entire guesthouse for exclusive use." },
    { id: "farmhouse", title: "Farmhouse", description: "A farmhouse with private guest accommodation." },
    { id: "cottage", title: "Cottage", description: "A small independent holiday home." },
    { id: "other", title: "Other entire place", description: "Another kind of complete accommodation." },
  ],
  private: [
    { id: "house-room", title: "Room in a house", description: "A private bedroom inside a house." },
    { id: "apartment-room", title: "Room in an apartment", description: "A private room inside an apartment." },
    { id: "guesthouse-room", title: "Room in a guesthouse", description: "A private guestroom with possible shared facilities." },
    { id: "farmhouse-room", title: "Room in a farmhouse", description: "A private room within a farmhouse." },
    { id: "other-room", title: "Other private room", description: "Another kind of private bedroom." },
  ],
  hostel: [
    { id: "hostel-dorm", title: "Hostel dormitory", description: "A bed in a shared hostel room." },
    { id: "hostel-building", title: "Private hostel building", description: "A managed hostel offering shared sleeping spaces." },
    { id: "hostel-other", title: "Other managed hostel", description: "Another professionally managed shared hostel accommodation." },
  ],
}
function validType(value: unknown): value is AccommodationType {
  return value === "entire" || value === "private" || value === "hostel"
}

export default function SmartStayClient() {
  const [selection, setSelection] =
    useState<AccommodationType>("entire")

  const [step, setStep] = useState(1)
  const [maxReached, setMaxReached] = useState(1)
  const [listingCopy, setListingCopy] = useState<SmartListingCopy>({ ...emptySmartListingCopy, highlights: [] })
  const [pricingDetails, setPricingDetails] = useState<SmartPricing>(defaultSmartPricing())
  const [roomsDetails, setRoomsDetails] = useState<SmartRoomsData>(defaultSmartRooms)
  const [location, setLocation] = useState<SmartLocation>({
    ...emptySmartLocation,
  })
  const [propertyCategory, setPropertyCategory] = useState("")
  const [loaded, setLoaded] = useState(false)
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("loading")

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const draft = JSON.parse(raw) as Partial<SavedDraft>
          if (draft.version === 1 && validType(draft.accommodationType)) {
            setSelection(draft.accommodationType)
            const matchingCategory = categoryOptions[draft.accommodationType]
              .find((item) => item.id === draft.propertyCategory)
            setPropertyCategory(matchingCategory?.id ?? "")
            setLocation(restoreSmartLocation(draft.location))
            setPricingDetails(restoreSmartPricing(draft.pricingDetails))
            setRoomsDetails(restoreSmartRooms(draft.roomsDetails))
            // AUTO_FILL_STEP6_V1: Restore edits; fill only an entirely blank Step 6 draft.
            const savedCopy = restoreSmartListingCopy(draft.listingCopy)
            if (
              draft.step === 6 &&
              matchingCategory &&
              !savedCopy.title.trim() &&
              !savedCopy.description.trim() &&
              savedCopy.highlights.length === 0
            ) {
              setListingCopy(suggestedListingCopy(
                draft.accommodationType,
                matchingCategory.id,
                restoreSmartLocation(draft.location),
                restoreSmartRooms(draft.roomsDetails),
              ))
            } else {
              setListingCopy(savedCopy)
            }
            // Only Step 1 and Step 2 exist in this development version.
            setStep(draft.step === 8 && matchingCategory ? 8 : draft.step === 7 && matchingCategory ? 7 : draft.step === 6 && matchingCategory ? 6 : draft.step === 5 && matchingCategory ? 5 : draft.step === 4 && matchingCategory ? 4 : draft.step === 3 && matchingCategory ? 3 : draft.step === 2 ? 2 : 1)
            // SMART_STAY_NAV_GUARD_V1: restore only steps the host has actually reached.
            setMaxReached(matchingCategory
              ? Math.min(8, Math.max(1,
                  Number.isInteger(draft.maxReached) ? Number(draft.maxReached) :
                  Number.isInteger(draft.step) ? Number(draft.step) : 1
                ))
              : draft.step === 2 ? 2 : 1)
          }
        }
      } catch {
        // Invalid or unavailable local draft: use defaults.
      }
      setLoaded(true)
      setSaveStatus("saved")
    }, 0)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!loaded) return

    const timer = window.setTimeout(() => {
      try {
        const draft: SavedDraft = {
          version: 1,
          accommodationType: selection,
          propertyCategory,
          location,
          roomsDetails,
          listingCopy,
          pricingDetails,
          maxReached,
          step,
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
        setSaveStatus("saved")
      } catch {
        setSaveStatus("saving")
      }
    }, 350)

    return () => window.clearTimeout(timer)
  }, [loaded, selection, propertyCategory, location, roomsDetails, listingCopy, pricingDetails, maxReached, step])

  function chooseType(value: AccommodationType) {
    if (value !== selection) {
      setPropertyCategory("")
    }
    setSelection(value)
    setSaveStatus("saving")
  }

  function chooseCategory(id: string) {
    setPropertyCategory(id)
    setSaveStatus("saving")
  }

  function changeLocation(next: SmartLocation) {
    setLocation(next)
    setSaveStatus("saving")
  }

  // SMART_STAY_NAV_GUARD_V1: The lower Next button is the only way to unlock a new step.
  function requiredStepError(forStep: number): string {
    if (forStep === 1 && !selection) return "Choose an accommodation type."
    if (forStep === 2 && !propertyCategory) return "Choose a property category."
    if (forStep === 3 && (
      location.city.trim().length < 2 ||
      location.area.trim().length < 2 ||
      location.address.trim().length < 5
    )) return "Enter a city, area and complete street address before continuing."
    if (forStep === 4) {
      const r = roomsDetails.rooms
      const propertyType = selection === "private" ? "Private Room" : selection === "hostel" ? "Shared Room" : propertyCategory === "apartment" ? "Apartment" : "House"
      const spaceType = selection === "private" ? "Private Room" : selection === "hostel" ? "Shared Room" : "Entire Place"
      if (!validRoomsGuests(r, propertyType, spaceType)) {
        return "Complete guest counts, bedrooms, beds, bathrooms and furnishing details."
      }
      const configuredBeds = Object.values(roomsDetails.bedTypes).reduce((sum, n) => sum + n, 0)
      if (configuredBeds > 0 && configuredBeds !== r.beds) {
        return "The bed types must add up to the total number of beds."
      }
      if (selection !== "entire" && (
        !roomsDetails.privacy.bathroom ||
        !roomsDetails.privacy.entrance ||
        !roomsDetails.privacy.bedroomLock ||
        (selection === "private" && !roomsDetails.privacy.occupants)
      )) return "Complete the room privacy, entrance, bathroom and occupancy details."
    }
    if (forStep === 6 && (
      listingCopy.title.trim().length < 10 ||
      listingCopy.title.trim().length > 80 ||
      listingCopy.description.trim().length < 50 ||
      listingCopy.description.trim().length > 1500
    )) return "Complete the title (10–80 characters) and description (50–1,500 characters)."
    if (forStep === 7 && (!validSmartPricing(pricingDetails) || pricingDetails.acceptedPayments.length === 0)) {
      return "Select a rental plan, enter valid rates, and choose a payment preference."
    }
    // Step 5 photos live in IndexedDB; check them when Next is clicked.
    return ""
  }

  async function hasSavedPhoto(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      try {
        const request = indexedDB.open("plotvisitor-smart-stay-photo-tour-v1", 1)
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains("draft")) {
            request.result.createObjectStore("draft")
          }
        }
        request.onerror = () => reject(new Error("Photo storage is not available."))
        request.onsuccess = () => {
          const db = request.result
          try {
            const tx = db.transaction("draft", "readonly")
            const read = tx.objectStore("draft").get("photo-tour")
            read.onsuccess = () => {
              const result = read.result as { photos?: unknown[] } | undefined
              resolve(Array.isArray(result?.photos) && result.photos.length > 0)
              db.close()
            }
            read.onerror = () => {
              db.close()
              reject(new Error("Saved photos could not be checked."))
            }
          } catch (error) {
            db.close()
            reject(error)
          }
        }
      } catch (error) { reject(error) }
    })
  }
  async function changeStep(next: number, fromNextButton = false) {
    if (next < 1 || next > 8) return
    // Numbered step buttons and Edit buttons can only open previously reached steps.
    if (!fromNextButton && next > maxReached) return
    if (fromNextButton && (next !== step + 1 || step >= 8)) return
    // AUTO_FILL_STEP6_V1: Generate from entered facts on first visit only.
    // Never overwrite a host's existing title, description, or highlights.
    if (
      next === 6 &&
      step !== 6 &&
      propertyCategory &&
      !listingCopy.title.trim() &&
      !listingCopy.description.trim() &&
      listingCopy.highlights.length === 0
    ) {
      setListingCopy(suggestedListingCopy(selection, propertyCategory, location, roomsDetails))
      setSaveStatus("saving")
    }
    if (next >= 3 && !propertyCategory) return
    if (next === 4 && (location.city.trim().length < 2 || location.area.trim().length < 2 || location.address.trim().length < 5)) {
      window.alert("Confirm city, area and street address before continuing to rooms.")
      return
    }
    if (fromNextButton) {
      const error = requiredStepError(step)
      if (error) {
        window.alert(error)
        return
      }
      if (step === 5) {
        try {
          if (!(await hasSavedPhoto())) {
            window.alert("Upload at least one property photo before continuing.")
            return
          }
        } catch {
          window.alert("Unable to verify saved photos. Please check browser storage and try again.")
          return
        }
      }
      setMaxReached((previous) => Math.max(previous, next))
    }
    setStep(next)
    setSaveStatus("saving")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  function resetDraft() {
    if (!window.confirm("Start a new draft? Your current saved selection will be cleared.")) {
      return
    }

    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // The form can still reset in memory.
    }
    setSelection("entire")
    setPropertyCategory("")
    setLocation({ ...emptySmartLocation })
    setRoomsDetails(defaultSmartRooms())
    setListingCopy({ ...emptySmartListingCopy, highlights: [] })
    setPricingDetails(defaultSmartPricing())
    void clearSmartPhotoTour().catch(() => {
      window.alert("Photo draft could not be cleared from browser storage.")
    })
    setStep(1)
    setMaxReached(1)
    setSaveStatus("saving")
  }

  const selected = options.find((option) => option.value === selection)

  return (
    <main className="pv-standard min-h-screen bg-[#F7F8FA] px-4 py-8 text-[#102B4D] sm:py-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/stays/host"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#102B4D] hover:text-[#B58A2A]"
          >
            <ArrowLeft className="size-4" />
            Host dashboard
          </Link>

          <div className="flex items-center gap-3">
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
            >
              {saveStatus === "saved" ? (
                <>
                  <CheckCircle2 className="size-4 text-green-600" />
                  Saved on this device
                </>
              ) : saveStatus === "saving" ? (
                "Saving..."
              ) : (
                "Loading draft..."
              )}
            </span>

            <button
              type="button"
              onClick={resetDraft}
              disabled={!loaded}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium"
            >
              <RotateCcw className="size-3.5" />
              Restart
            </button>
          </div>
        </header>

        {/* NUMBERED PROGRESS STEPPER */}
        <section
          aria-label="Listing progress"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 py-5 shadow-sm md:px-7"
        >
          <div className="overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:thin]">
            <div className="grid min-w-[760px] grid-cols-8 gap-2">
              {steps.map((label, index) => {
                const number = index + 1
                const complete = number < step
                const active = number === step
                const accessible = loaded && number <= maxReached

                return (
                  <button
                    key={label}
                    type="button"
                    disabled={!accessible || !loaded}
                    onClick={() => changeStep(number)}
                    aria-current={active ? "step" : undefined}
                    className="flex min-w-0 flex-col items-center gap-2 text-center disabled:cursor-default"
                  >
                    <span
                      className={`flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition ${
                        complete
                          ? "border-[#102B4D] bg-[#102B4D] text-white"
                          : active
                            ? "border-[#D1A526] bg-[#D1A526] text-white"
                            : "border-slate-200 bg-[#F5F5F5] text-slate-500"
                      }`}
                    >
                      {complete ? <Check className="size-5" /> : number}
                    </span>

                    <span
                      className={`text-xs leading-4 ${
                        active
                          ? "font-bold text-[#102B4D]"
                          : "font-medium text-slate-600"
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-[#D1A526] transition-all duration-300"
              style={{ width: `${(step / steps.length) * 100}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Step {step} of 8</span>
            <span>{Math.round((step / 8) * 100)}% complete</span>
          </div>
        </section>

        {/* ACTIVE WIZARD CONTENT */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-7">
          {step === 1 ? (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-[#102B4D] md:text-3xl">
                What type of place will guests have?
              </h1>

              <p className="mt-2 text-sm text-muted-foreground">
                Choose the accommodation guests will be booking.
              </p>

              <div className="mt-7 space-y-3">
                {options.map((option) => {
                  const Icon = option.icon
                  const active = selection === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={!loaded}
                      aria-pressed={active}
                      onClick={() => chooseType(option.value)}
                      className={`flex w-full items-center justify-between gap-4 rounded-xl border p-4 text-left transition sm:p-5 ${
                        active
                          ? "border-[#B58A2A] bg-[#FBF6EA] ring-1 ring-[#B58A2A]"
                          : "border-[#E2E8F0] bg-white hover:border-[#B58A2A]"
                      }`}
                    >
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[#102B4D] sm:text-lg">
                          {option.title}
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {option.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <Icon
                          className={`size-8 ${
                            active ? "text-[#B58A2A]" : "text-[#344B68]"
                          }`}
                          strokeWidth={1.7}
                        />
                        {active && (
                          <CheckCircle2 className="size-5 text-[#B58A2A]" />
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </>
          ) : step === 2 ? (
            <>
              <h1 className="text-2xl font-bold text-[#102B4D] md:text-3xl">
                Accommodation category
              </h1>

              <p className="mt-3 text-sm text-muted-foreground">
                Selected: {selected?.title}
              </p>

              <p className="mt-5 text-sm font-semibold text-[#102B4D]">
                What type of property is it?
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Choose the option that best describes your accommodation.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryOptions[selection].map((item) => {
                  const active = propertyCategory === item.id

                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!loaded}
                      aria-pressed={active}
                      onClick={() => chooseCategory(item.id)}
                      className={`flex min-h-32 flex-col justify-between gap-3 rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-[#B58A2A] bg-[#FBF6EA] ring-1 ring-[#B58A2A]"
                          : "border-[#E2E8F0] bg-white hover:border-[#B58A2A]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <House className={`size-7 ${active ? "text-[#B58A2A]" : "text-[#344B68]"}`} />
                        {active && <CheckCircle2 className="size-5 text-[#B58A2A]" />}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#102B4D] sm:text-base">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          {item.description}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {propertyCategory && (
                <p className="mt-5 flex items-center gap-2 text-sm text-green-700">
                  <CheckCircle2 className="size-4" />
                  Selected: {categoryOptions[selection].find((item) => item.id === propertyCategory)?.title}
                </p>
              )}

            </>
          ) : step === 3 ? (
            <SmartLocationStep
              value={location}
              onChange={changeLocation}
            />
          ) : step === 4 ? (
            <SmartRoomsStep
              type={selection}
              category={propertyCategory}
              value={roomsDetails}
              onChange={(next) => {setRoomsDetails(next); setSaveStatus("saving")}}
            />
          ) : step === 5 ? (
            <SmartPhotoTourStep
              bedrooms={selection === "private" ? 1 : roomsDetails.rooms.bedrooms}
              bathrooms={roomsDetails.rooms.bathrooms}
            />
          ) : step === 6 ? (
            <SmartTitleDescriptionStep
              type={selection}
              category={propertyCategory}
              location={location}
              rooms={roomsDetails}
              value={listingCopy}
              onChange={(next) => { setListingCopy(next); setSaveStatus("saving") }}
            />
          ) : step === 7 ? (
            <SmartPricingStep
              value={pricingDetails}
              onChange={(next) => { setPricingDetails(next); setSaveStatus("saving") }}
            />
          ) : (
            <SmartReviewStep
              accommodationType={selection}
              category={propertyCategory}
              location={location}
              rooms={roomsDetails}
              listingCopy={listingCopy}
              pricing={pricingDetails}
              onEdit={changeStep}
            />
          )}

          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => changeStep(step - 1)}
              disabled={!loaded || step === 1}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>

            <button
              type="button"
              disabled={!loaded || step === 8 || Boolean(requiredStepError(step))}
              onClick={() => changeStep(step + 1, true)}
              className="pv-primary-button inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold disabled:opacity-50"
            >
              Next
              <ArrowRight className="size-4" />
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
