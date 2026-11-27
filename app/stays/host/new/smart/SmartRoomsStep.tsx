"use client"

import { useState } from "react"
import { BedDouble, DoorClosed, ListChecks, ShieldCheck, X, Check, ChevronRight } from "lucide-react"
import RoomsGuests, { defaultRoomsGuests, type RoomsGuestsData } from "@/components/short-stay/RoomsGuests"
import Amenities, { defaultAmenities, type AmenitiesData } from "@/components/short-stay/Amenities"

export type PrivacyDetails = {
  occupants: string
  otherOccupants: number
  bedroomLock: string
  bathroom: string
  entrance: string
  kitchen: string
  livingRoom: string
  guestAccess: string
}
export type SmartRoomsData = {
  rooms: RoomsGuestsData
  amenities: AmenitiesData
  bedTypes: Record<string, number>
  privacy: PrivacyDetails
}

const emptyPrivacy: PrivacyDetails = {
  occupants: "", otherOccupants: 0, bedroomLock: "", bathroom: "",
  entrance: "", kitchen: "", livingRoom: "", guestAccess: "",
}
export function defaultSmartRooms(): SmartRoomsData {
  return { rooms: defaultRoomsGuests("Apartment"), amenities: defaultAmenities(), bedTypes: {}, privacy: { ...emptyPrivacy } }
}
export function restoreSmartRooms(raw: unknown): SmartRoomsData {
  const defaults = defaultSmartRooms()
  if (!raw || typeof raw !== "object") return defaults
  const v = raw as Partial<SmartRoomsData>
  const r = v.rooms
  const a = v.amenities
  const p = v.privacy
  return {
    rooms: r && typeof r === "object" ? {
      ...defaults.rooms,
      ...Object.fromEntries(Object.entries(r).filter(([k, val]) =>
        k in defaults.rooms && (typeof val === "string" || typeof val === "boolean" || (typeof val === "number" && Number.isFinite(val)))
      )),
    } : defaults.rooms,
    amenities: {
      selected: Array.isArray(a?.selected) ? a.selected.filter((s): s is string => typeof s === "string").slice(0, 150) : [],
      custom: Array.isArray(a?.custom) ? a.custom.filter((s): s is string => typeof s === "string").slice(0, 100) : [],
    },
    bedTypes: v.bedTypes && typeof v.bedTypes === "object" ? Object.fromEntries(Object.entries(v.bedTypes)
      .filter(([key, n]) => ["King", "Queen", "Double", "Single", "Bunk", "Sofa bed"].includes(key) && Number.isInteger(n) && n >= 0 && n <= 30)) : {},
    privacy: p && typeof p === "object" ? {
      ...defaults.privacy,
      ...Object.fromEntries(Object.entries(p).filter(([key, val]) =>
        key in defaults.privacy && (typeof val === "string" || (key === "otherOccupants" && typeof val === "number" && Number.isInteger(val) && val >= 0 && val <= 30))
      )),
    } : defaults.privacy,
  }
}

const bedNames = ["King", "Queen", "Double", "Single", "Bunk", "Sofa bed"]
const amenityNames = ["Wi-Fi", "Air Conditioning", "Heating", "TV", "Hot Water", "Electricity Backup", "Bed Linen", "Towels", "Kitchen", "Refrigerator", "Microwave", "Washing Machine", "Iron", "Dining Area", "Free Parking", "Paid Parking", "Elevator", "Balcony", "Garden", "Security / CCTV", "Workspace", "Gym", "Swimming Pool", "BBQ Area", "First Aid Kit", "Fire Extinguisher"]
const fieldChoices: {key: keyof Omit<PrivacyDetails, "otherOccupants">; title: string; options: string[]}[] = [
  {key: "occupants", title: "Who else stays in the property?", options: ["Host only", "Host and family", "Other guests or tenants", "Nobody else"]},
  {key: "bedroomLock", title: "Does the bedroom door lock?", options: ["Yes, private lock", "No lock"]},
  {key: "bathroom", title: "Bathroom arrangement", options: ["Attached private bathroom", "Dedicated private bathroom", "Shared bathroom"]},
  {key: "entrance", title: "Guest entrance", options: ["Private entrance", "Shared entrance", "Reception or staff entrance"]},
  {key: "kitchen", title: "Kitchen access", options: ["Full cooking", "Light cooking", "Fridge or microwave only", "No access"]},
  {key: "livingRoom", title: "Living room access", options: ["Shared lounge", "Private lounge", "No access"]},
  {key: "guestAccess", title: "Entry hours", options: ["24-hour access", "Check-in window or curfew applies"]},
]

type Props = { type: "entire" | "private" | "hostel"; category: string; value: SmartRoomsData; onChange: (v: SmartRoomsData) => void }
export default function SmartRoomsStep({type, category, value, onChange}: Props) {
  const [popup, setPopup] = useState<"beds" | "privacy" | "amenities" | null>(null)
  const [amenitySearch, setAmenitySearch] = useState("")
  const isPrivate = type === "private"
  const isHostel = type === "hostel"
  const propertyType = isPrivate ? "Private Room" : isHostel ? "Shared Room" : category === "apartment" ? "Apartment" : "House"
  const spaceType = isPrivate ? "Private Room" : isHostel ? "Shared Room" : "Entire Place"
  const totalBeds = Object.values(value.bedTypes).reduce((sum, n) => sum + n, 0)
  const change = (patch: Partial<SmartRoomsData>) => onChange({...value, ...patch})
  const changePrivacy = (key: keyof PrivacyDetails, selected: string | number) =>
    change({privacy: {...value.privacy, [key]: selected}})

  return <div className="space-y-6">
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#B58A2A]">Smart accommodation setup</p>
      <h1 className="mt-2 text-2xl font-bold text-[#102B4D] md:text-3xl">Tell guests about your space</h1>
      <p className="mt-2 text-sm text-slate-600">Use counters and quick selections. Detailed options open only when needed.</p>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <RoomsGuests propertyType={propertyType} spaceType={spaceType} value={value.rooms} onChange={rooms => change({rooms})}/>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <button type="button" onClick={() => setPopup("beds")} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#B58A2A]">
        <span className="flex items-center gap-3"><BedDouble className="size-6 text-[#B58A2A]"/><span><strong className="block text-[#102B4D]">Configure bed types</strong><small className="text-slate-500">{totalBeds} bed(s) assigned · {value.rooms.beds} total beds</small></span></span><ChevronRight className="size-4"/>
      </button>
      <button type="button" onClick={() => setPopup("amenities")} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-[#B58A2A]">
        <span className="flex items-center gap-3"><ListChecks className="size-6 text-[#B58A2A]"/><span><strong className="block text-[#102B4D]">Add amenities</strong><small className="text-slate-500">{value.amenities.selected.length} selected · optional custom features</small></span></span><ChevronRight className="size-4"/>
      </button>
    </div>
    {(isPrivate || isHostel) && <button type="button" onClick={() => setPopup("privacy")} className="flex w-full items-center justify-between rounded-xl border border-[#E2D4B5] bg-[#FFF9EE] p-4 text-left hover:border-[#B58A2A]">
      <span className="flex items-center gap-3"><DoorClosed className="size-6 text-[#B58A2A]"/><span><strong className="block text-[#102B4D]">{isPrivate ? "Private room and shared-home details" : "Shared hostel privacy and facilities"}</strong><small className="text-slate-600">Who is present, bathroom, locks, access, and shared spaces</small></span></span><ChevronRight className="size-4"/>
    </button>}
    {totalBeds > 0 && totalBeds !== value.rooms.beds && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Your bed-type total ({totalBeds}) differs from the bed count ({value.rooms.beds}). Please make them match before final submission.</p>}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"><ShieldCheck className="mr-2 inline size-4 text-[#B58A2A]"/>Only select amenities and privacy features that guests can actually use. Information saves to this browser draft automatically.</div>
    {popup && <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 p-3 sm:p-5" role="presentation" onMouseDown={e => {if(e.target === e.currentTarget) setPopup(null)}}>
      <div role="dialog" aria-modal="true" aria-label={popup === "beds" ? "Bed configuration" : popup === "privacy" ? "Room privacy details" : "Add amenities"} className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4"><h2 className="text-lg font-bold text-[#102B4D]">{popup === "beds" ? "Sleeping arrangements" : popup === "privacy" ? "Privacy and guest access" : "Choose amenities"}</h2><button type="button" aria-label="Close" onClick={()=>setPopup(null)} className="rounded-lg p-2 hover:bg-slate-100"><X className="size-5"/></button></div>
        <div className="overflow-y-auto p-5">
          {popup === "beds" && <div className="space-y-2"><p className="mb-4 text-sm text-slate-600">Add the type and number of beds. These should match the guest bed count.</p>{bedNames.map(name => <div key={name} className="flex items-center justify-between border-b border-slate-100 py-3"><span className="font-medium">{name}</span><div className="flex items-center gap-3"><button type="button" aria-label={`Remove ${name}`} className="size-9 rounded-full border" onClick={()=>change({bedTypes:{...value.bedTypes,[name]:Math.max(0,(value.bedTypes[name]||0)-1)}})}>−</button><span className="w-6 text-center">{value.bedTypes[name]||0}</span><button type="button" aria-label={`Add ${name}`} className="size-9 rounded-full border" onClick={()=>change({bedTypes:{...value.bedTypes,[name]:Math.min(30,(value.bedTypes[name]||0)+1)}})}>+</button></div></div>)}</div>}
          {popup === "privacy" && <div className="space-y-6">{fieldChoices.filter(field => !isHostel || field.key !== "occupants").map(field => <fieldset key={field.key}><legend className="mb-2 font-semibold text-[#102B4D]">{field.title}</legend><div className="flex flex-wrap gap-2">{field.options.map(option => <button key={option} type="button" aria-pressed={value.privacy[field.key]===option} onClick={()=>changePrivacy(field.key,option)} className={`rounded-xl border px-3 py-2 text-sm ${value.privacy[field.key]===option ? "border-[#B58A2A] bg-[#FFF8E8] font-semibold text-[#102B4D]" : "border-slate-200 text-slate-600"}`}>{value.privacy[field.key]===option && <Check className="mr-1 inline size-4"/>}{option}</button>)}</div></fieldset>)}{isPrivate && value.privacy.occupants && value.privacy.occupants !== "Nobody else" && <div><p className="mb-2 font-semibold">Approximately how many other occupants?</p><div className="flex items-center gap-3"><button type="button" className="rounded-full border px-3 py-2" onClick={()=>changePrivacy("otherOccupants",Math.max(0,value.privacy.otherOccupants-1))}>−</button><span>{value.privacy.otherOccupants}</span><button type="button" className="rounded-full border px-3 py-2" onClick={()=>changePrivacy("otherOccupants",Math.min(30,value.privacy.otherOccupants+1))}>+</button></div></div>}</div>}
          {popup === "amenities" && <div className="space-y-3"><label className="block text-sm font-semibold">Find an amenity<input value={amenitySearch} onChange={e=>setAmenitySearch(e.target.value)} placeholder="Search a facility, e.g. parking" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm"/></label>{amenitySearch.trim() ? <div className="grid gap-2 sm:grid-cols-2">{[...amenityNames, ...value.amenities.custom].filter(name => name.toLowerCase().includes(amenitySearch.toLowerCase())).map(name => <button key={name} type="button" aria-pressed={value.amenities.selected.includes(name)} onClick={() => change({amenities: {...value.amenities, selected: value.amenities.selected.includes(name) ? value.amenities.selected.filter(item => item !== name) : [...value.amenities.selected, name]}})} className={`rounded-xl border p-3 text-left text-sm ${value.amenities.selected.includes(name) ? "border-[#B58A2A] bg-[#FFF8E8]" : "border-slate-200"}`}>{value.amenities.selected.includes(name) ? "✓ " : ""}{name}</button>)}{![...amenityNames, ...value.amenities.custom].some(name => name.toLowerCase().includes(amenitySearch.toLowerCase())) && <p className="text-sm text-slate-500">No matching amenity. Clear search to add a custom facility.</p>}</div> : <Amenities value={value.amenities} onChange={amenities => change({amenities})}/>}</div>}
        </div>
        <div className="border-t border-slate-200 p-4 text-right"><button type="button" onClick={()=>setPopup(null)} className="pv-primary-button px-6 py-3 text-sm font-semibold">Done · Saved</button></div>
      </div>
    </div>}
  </div>
}