"use client"

import { useState } from "react"

const DRAFT_KEY = "plotvisitor-smart-stay-draft-v1"
const BACKUP_KEY = "plotvisitor-demo-original-draft-v1"
const DB_NAME = "plotvisitor-smart-stay-photo-tour-v1"
const STORE = "draft"
const PHOTO_KEY = "photo-tour"
const PHOTO_BACKUP = "demo-previous-photo-tour"
const ASSETS = [
  { src: "/dummy/prop1.jpg", room: "Exterior", name: "Exterior and swimming pool" },
  { src: "/dummy/prop4.jpg", room: "Exterior", name: "Garden and front entrance" },
  { src: "/dummy/prop2.jpg", room: "Exterior", name: "Property entrance" },
  { src: "/dummy/prop3.jpg", room: "Exterior", name: "Building front view" },
  { src: "/dummy/prop6.jpg", room: "Additional photos", name: "Neighborhood overview" },
]

function dateKey(offset: number): string {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function mockRoomSvg(room: string, variant: number): Blob {
  const bedroom = room.startsWith("Bedroom")
  const bathroom = room.startsWith("Bathroom")
  const kitchen = room === "Kitchen"
  const label = room.replace(/&/g, "and")
  const palette = bedroom
    ? ["#D9D0C6", "#928173", "#FAF3E8"]
    : bathroom ? ["#CBD5DE", "#879BA5", "#F4F9FC"]
      : kitchen ? ["#E6D6C5", "#A18D7A", "#FEF9EE"]
        : ["#C9B9A5", "#8D7E6F", "#FFF7EA"]
  const furnishing = bathroom
    ? '<rect x="270" y="240" width="560" height="270" rx="35" fill="#FFFFFF"/><rect x="295" y="265" width="510" height="205" rx="28" fill="#B4D6E3"/><rect x="940" y="210" width="155" height="330" rx="14" fill="#EEF2F2"/>'
    : kitchen
      ? '<rect x="160" y="270" width="880" height="230" rx="13" fill="#F8F4EE"/><rect x="165" y="260" width="870" height="24" fill="#63574C"/><rect x="350" y="295" width="4" height="200" fill="#D4C9BC"/><rect x="680" y="295" width="4" height="200" fill="#D4C9BC"/>'
      : bedroom
        ? '<rect x="255" y="300" width="720" height="265" rx="28" fill="#7F6E60"/><rect x="275" y="295" width="680" height="210" rx="18" fill="#F3EDE4"/><rect x="305" y="314" width="270" height="85" rx="13" fill="#FFF"/><rect x="650" y="314" width="270" height="85" rx="13" fill="#FFF"/>'
        : '<rect x="150" y="320" width="900" height="210" rx="45" fill="#C9AD8F"/><rect x="220" y="288" width="270" height="110" rx="25" fill="#E9D6BF"/><rect x="680" y="288" width="270" height="110" rx="25" fill="#E9D6BF"/><rect x="470" y="470" width="300" height="75" rx="22" fill="#776457"/>'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="720" viewBox="0 0 1200 720"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${palette[0]}"/><stop offset="1" stop-color="${palette[2]}"/></linearGradient></defs><rect width="1200" height="720" fill="url(#g)"/><path d="M0 545h1200v175H0z" fill="${palette[1]}" opacity=".35"/><rect x="75" y="75" width="1050" height="480" rx="20" fill="${palette[2]}" opacity=".38"/><rect x="865" y="98" width="260" height="175" rx="10" fill="#B5D2DA"/><path d="M995 98v175M865 185h260" stroke="#FBF9F2" stroke-width="13"/>${furnishing}<rect x="40" y="600" width="1120" height="89" rx="15" fill="#102B4D" opacity=".90"/><text x="80" y="640" font-family="Arial,sans-serif" font-size="32" font-weight="bold" fill="#FFFFFF">DEMO ${label.toUpperCase()} ${variant}</text><text x="80" y="672" font-family="Arial,sans-serif" font-size="19" fill="#EDDDB6">Illustration for layout testing - not a real property photo</text></svg>`
  return new Blob([svg], { type: "image/svg+xml" })
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("IndexedDB unavailable"))
  })
}

function getKey(db: IDBDatabase, key: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).get(key)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error("Cannot read browser storage"))
  })
}
function putKey(db: IDBDatabase, key: string, value: unknown): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite")
    tx.objectStore(STORE).put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error("Photo storage failed"))
    tx.onabort = () => reject(tx.error ?? new Error("Photo storage aborted"))
  })
}
function deleteKey(db: IDBDatabase, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite")
    tx.objectStore(STORE).delete(key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error("Photo storage restore failed"))
  })
}

export default function DemoSetupPage() {
  const [working, setWorking] = useState(false)
  const [message, setMessage] = useState("")
  const [installed, setInstalled] = useState(false)

  async function installDemo() {
    if (working) return
    if (!window.confirm("Load DEMO sample details and replace your current local Smart Stay draft and photos? A backup of both will be saved in this browser first.")) return
    setWorking(true)
    setMessage("Preparing local demo photos...")
    let db: IDBDatabase | null = null
    try {
      if (localStorage.getItem(BACKUP_KEY) !== null) throw new Error("A demo backup already exists. Restore it before loading another demo.")
      db = await openDb()
      const existingPhotoBackup = await getKey(db, PHOTO_BACKUP)
      if (existingPhotoBackup !== undefined) throw new Error("A previous photo backup exists. Restore it before loading a new demo.")
      const previousDraft = localStorage.getItem(DRAFT_KEY)
      const previousPhotos = await getKey(db, PHOTO_KEY)
      const photos: { id: string; filename: string; name: string; room: string; caption: string; blob: Blob }[] = []
      for (const [index, asset] of ASSETS.entries()) {
        const result = await fetch(asset.src)
        if (!result.ok) throw new Error(`Missing image: ${asset.src}`)
        const blob = await result.blob()
        if (!blob.type.startsWith("image/")) throw new Error(`Not an image: ${asset.src}`)
        photos.push({ id: crypto.randomUUID(), filename: `demo-${index + 1}.jpg`, name: asset.name, room: asset.room, caption: "Illustrative stock photo from the website's existing demo assets.", blob })
      }
      for (const [room, variant] of [
        ["Living room", 1], ["Living room", 2], ["Bedroom 1", 1], ["Bedroom 2", 1], ["Bathroom 1", 1], ["Kitchen", 1], ["Dining area", 1]
      ] as const) {
        photos.push({ id: crypto.randomUUID(), filename: `demo-${room.toLowerCase().replace(/\s+/g, "-")}-${variant}.svg`, name: `${room} - example ${variant}`, room, caption: "Illustrative demo graphic, not an actual room photo.", blob: mockRoomSvg(room, variant) })
      }
      const tour = {
        photos,
        coverId: photos[0].id,
        rooms: ["Bedroom 1", "Bedroom 2", "Bathroom 1", "Living room", "Kitchen", "Dining area", "Balcony", "Exterior", "Parking", "Additional photos"],
      }
      const sample = {
        version: 1,
        step: 8,
        maxReached: 8,
        selection: "entire",
        accommodationType: "entire",
        propertyCategory: "house",
        location: { city: "Lahore", area: "DHA Phase 6", address: "Demo House 12, Street 4, Block A, DHA Phase 6, Lahore", unit: "Ground and first floor", coordinates: { lat: 31.4697, lng: 74.4468 } },
        roomsDetails: {
          rooms: { adults: 6, children: 2, infants: 1, petsAllowed: false, maxPets: 0, bedrooms: 2, beds: 2, bathrooms: 2, furnishing: "Furnished", floor: "Ground and first floor" },
          amenities: { selected: ["Wi-Fi", "Air Conditioning", "Heating", "TV", "Hot Water", "Electricity Backup", "Bed Linen", "Towels", "Kitchen", "Refrigerator", "Microwave", "Washing Machine", "Iron", "Dining Area", "Free Parking", "Garden", "Workspace", "First Aid Kit", "Fire Extinguisher"], custom: [] },
          bedTypes: { King: 1, Queen: 1 },
          privacy: { occupants: "Nobody else", otherOccupants: 0, bedroomLock: "Yes, private lock", bathroom: "Dedicated private bathroom", entrance: "Private entrance", kitchen: "Full cooking", livingRoom: "Private lounge", guestAccess: "24-hour access" },
        },
        listingCopy: {
          title: "Demo 2-Bedroom Family Home in DHA Phase 6 Lahore",
          description: "Explore this sample two-bedroom home in DHA Phase 6, Lahore. This demonstration listing is designed to show how Plot Visitor's guest preview, photo tour, room categories, rates, and amenities appear to potential guests. It includes sample information for eight guests, two bedrooms, two bathrooms, a furnished living room, kitchen facilities, Wi-Fi, parking and electricity backup. All property details and images are illustrative and must not be published as a real listing.",
          highlights: ["Wi-Fi", "Air Conditioning", "Free Parking", "Kitchen", "Electricity Backup", "Garden"],
        },
        pricingDetails: {
          availability: {
            plans: { hourly: false, nightly: true, day24: true, weekly: true, monthly: true },
            prices: { hourly: "", nightly: "18000", day24: "22000", weekly: "112000", monthly: "390000" },
            blockedDates: [dateKey(3), dateKey(4), dateKey(11)],
            bookingMode: "request", minNights: 1, advanceMonths: 6, allowSameDay: false,
            checkIn: "14:00", checkOut: "11:00", cancellation: "moderate",
            rules: { smoking: false, parties: false, pets: false, children: true },
          },
          cleaningFee: "2500", extraGuestFee: "1500", refundableDeposit: "10000",
          acceptedPayments: ["online", "bank", "cash"],
          additionalRules: "No smoking or parties. Please respect the neighbors and keep noise low after 10 PM.",
          arrivalInstructions: "Example only: Contact your host before arrival. Never place real door codes in this public listing.",
        },
      }
      // Backups are created before replacing any active draft storage.
      localStorage.setItem(BACKUP_KEY, JSON.stringify({ previousDraft, backedUpAt: new Date().toISOString() }))
      await putKey(db, PHOTO_BACKUP, { hadPhotos: previousPhotos !== undefined, previousPhotos })
      try {
        await putKey(db, PHOTO_KEY, tour)
        localStorage.setItem(DRAFT_KEY, JSON.stringify(sample))
      } catch (error) {
        if (previousPhotos === undefined) await deleteKey(db, PHOTO_KEY)
        else await putKey(db, PHOTO_KEY, previousPhotos)
        if (previousDraft === null) localStorage.removeItem(DRAFT_KEY)
        else localStorage.setItem(DRAFT_KEY, previousDraft)
        localStorage.removeItem(BACKUP_KEY)
        await deleteKey(db, PHOTO_BACKUP)
        throw error
      }
      setInstalled(true)
      setMessage(`Demo loaded with ${photos.length} sample photos. Click Open Guest Preview / Wizard.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load demo")
    } finally { db?.close(); setWorking(false) }
  }

  async function restoreOriginal() {
    if (working) return
    const backup = localStorage.getItem(BACKUP_KEY)
    if (!backup) { setMessage("No saved demo backup found in this browser."); return }
    if (!window.confirm("Restore your previous Smart Stay draft and photo tour? Current demo changes will be removed.")) return
    setWorking(true)
    let db: IDBDatabase | null = null
    try {
      const parsed = JSON.parse(backup) as { previousDraft: string | null }
      db = await openDb()
      const previous = await getKey(db, PHOTO_BACKUP) as { hadPhotos: boolean; previousPhotos?: unknown } | undefined
      if (!previous) throw new Error("Photo backup unavailable; restore stopped to avoid data loss.")
      if (previous.hadPhotos) await putKey(db, PHOTO_KEY, previous.previousPhotos)
      else await deleteKey(db, PHOTO_KEY)
      if (parsed.previousDraft === null) localStorage.removeItem(DRAFT_KEY)
      else localStorage.setItem(DRAFT_KEY, parsed.previousDraft)
      await deleteKey(db, PHOTO_BACKUP)
      localStorage.removeItem(BACKUP_KEY)
      setInstalled(false)
      setMessage("Original local draft and photos restored. Refresh the Smart Stay wizard to view them.")
    } catch (error) { setMessage(error instanceof Error ? error.message : "Restore failed") }
    finally { db?.close(); setWorking(false) }
  }

  return <main className="pv-standard mx-auto max-w-3xl space-y-5 px-4 py-10">
    <p className="text-xs font-bold uppercase tracking-widest text-[#B58A2A]">Local test utility</p>
    <h1 className="text-3xl font-bold text-[#102B4D]">Smart Short Stay Demo Setup</h1>
    <p className="text-sm leading-7 text-slate-600">Load a complete sample listing for Step 8 Guest Preview and the room-by-room Photo Tour. Sample rates, dates, amenities, and address are fictional. This tool writes only to this browser&apos;s local draft and photo storage. It does not use Firebase.</p>
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">The 5 example exterior images are already in this website&apos;s public/dummy folder; 7 additional room graphics are visibly marked as demo illustrations. They are not photographs of a real matching property. A backup of your previous browser draft and photos will be created before loading the demo.</div>
    <div className="flex flex-wrap gap-3">
      <button type="button" disabled={working || installed} onClick={() => void installDemo()} className="rounded-xl bg-[#102B4D] px-5 py-3 font-semibold text-white disabled:opacity-40">{working ? "Working..." : installed ? "Demo loaded" : "Load complete demo listing"}</button>
      <a href="/stays/host/new/smart" className="rounded-xl border border-[#B58A2A] px-5 py-3 font-semibold text-[#102B4D]">Open Smart Stay wizard</a>
      <button type="button" disabled={working} onClick={() => void restoreOriginal()} className="rounded-xl border px-5 py-3 font-semibold text-[#102B4D] disabled:opacity-40">Restore previous draft & photos</button>
    </div>
    {message && <p role="status" className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-[#102B4D]">{message}</p>}
    <p className="text-xs text-slate-500">After loading: open the wizard, select Step 8, choose Guest Preview, click the gallery / Show all photos, jump between room categories, and test the photo lightbox arrows.</p>
  </main>
}