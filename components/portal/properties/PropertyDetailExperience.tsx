"use client"

import MoreAgentListings from "@/components/portal/properties/MoreAgentListings"
import {
  useState,
  type FormEvent,
  type ReactNode
} from "react"
import Link from "next/link"
import Image from "next/image"
import PropertyCompareButton from "./PropertyCompareButton"
import {
  ArrowLeft,
  Building2,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flag,
  Heart,
  Hash,
  Images,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Printer,
  Share2,
  ShieldCheck,
  Star,
  UserRound,
  Video,
  X
} from "lucide-react"

import {
  House,
  Ruler,
  BedDouble,
  Bath,
  CarFront,
  Layers3,
  Sofa,
  Tag,
  KeyRound,
  Route,
  Droplets,
  Warehouse,
  Store,
  LandPlot,
  Info,
  type LucideIcon
} from "lucide-react"


type Media = {
  type: "image" | "video"
  src: string
}

type Property = {
  id: string
  slug: string
  title: string
  propertyId: string
  ownerId: string
  approvalStatus: string
  purpose: string
  type: string
  propertyType: string
  propertySubtype?: string
  propertyDetails?: Record<string, unknown>
  condition: string
  furnishing: string
  price: number
  priceLacs: number
  size: number
  sizeUnit: string
  area: string
  bedrooms: number
  bathrooms: number
  parkingCapacity: string
  floor: string
  city: string
  location: string
  latitude?: number
  longitude?: number
  description: string
  contactNumber: string
  contactEmail?: string
  ownerName?: string
  agencyName?: string
  ownerAvatar?: string
  ownerRating?: number
  ownerReviewCount?: number
  responseTime?: string
  ownerProfileUrl?: string
}

type Props = {
  property: Property
  mediaItems: Media[]
  activeMedia: number
  onMediaChange: (index: number) => void
  onPrevious: () => void
  onNext: () => void
  statusLabel: string
  priceLabel: string
  mapUrl: string
}

const fieldsBySubtype: Record<string, string[]> = {
  House: ["Bedrooms","Bathrooms","Floors","Parking","Furnishing"],
  "Upper Portion": ["Bedrooms","Bathrooms","Floor Level","Furnishing"],
  "Lower Portion": ["Bedrooms","Bathrooms","Floor Level","Furnishing"],
  Farmhouse: ["Bedrooms","Bathrooms","Floors","Parking","Furnishing"],
  Villa: ["Bedrooms","Bathrooms","Floors","Parking","Furnishing"],
  Townhouse: ["Bedrooms","Bathrooms","Floors","Parking","Furnishing"],
  Flat: ["Bedrooms","Bathrooms","Floor Level","Parking","Furnishing"],
  "Studio Apartment": ["Bathrooms","Floor Level","Furnishing"],
  Penthouse: ["Bedrooms","Bathrooms","Floor Level","Parking","Furnishing"],
  "Duplex Apartment": ["Bedrooms","Bathrooms","Floors","Parking","Furnishing"],
  "Serviced Apartment": ["Bedrooms","Bathrooms","Floor Level","Furnishing"],
  "Rental Apartment Room": ["Room Type","Bathroom Type","Furnishing","Floor Level"],
  "Residential Plot": ["Possession","Development Status","Road Width"],
  "Commercial Plot": ["Possession","Development Status","Road Width","Frontage"],
  "Agricultural Land": ["Irrigation","Water Source","Road Access"],
  "Industrial Plot": ["Development Status","Power Supply","Road Access"],
  "Plot File": ["File Status","Transfer Status"],
  Shop: ["Floor Level","Frontage","Washroom"],
  Office: ["Floor Level","Furnishing","Parking","Meeting Rooms"],
  Showroom: ["Floor Level","Frontage","Parking"],
  Warehouse: ["Clear Height","Loading Access","Power Supply"],
  Factory: ["Power Supply","Loading Access","Covered Area"],
  Building: ["Floors","Parking","Covered Area"],
  Plaza: ["Floors","Parking","Covered Area"]
}

const panel =
  "rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"

const navy =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#102B4D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#173D68]"

const outline =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"

const input =
  "min-h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"

const heading =
  "text-base font-bold text-[#102B4D] dark:text-foreground"

function display(value: unknown): string {
  if (typeof value === "string") return value.trim()
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }
  if (typeof value === "boolean") return value ? "Yes" : "No"
  return ""
}

function readDetail(
  details: Record<string, unknown>,
  label: string
) {
  const camel = label
    .replace(/\s+(.)/g, (_, char: string) => char.toUpperCase())
    .replace(/^./, char => char.toLowerCase())

  const keys = [
    label,
    camel,
    label.toLowerCase(),
    label.replace(/\s/g, "")
  ]

  const sources: Record<string, unknown>[] = [details]

  const nested = details.specifications
  if (
    nested &&
    typeof nested === "object" &&
    !Array.isArray(nested)
  ) {
    sources.push(nested as Record<string, unknown>)
  }

  for (const source of sources) {
    for (const key of keys) {
      if (source[key] !== undefined) {
        return display(source[key])
      }
    }
  }

  return ""
}

function normalizePhone(raw: string) {
  let value = raw.replace(/\D/g, "")

  if (value.startsWith("00")) value = value.slice(2)
  if (value.startsWith("0") && value.length === 11) {
    value = "92" + value.slice(1)
  }
  if (value.length === 10 && value.startsWith("3")) {
    value = "92" + value
  }

  return value.length >= 10 && value.length <= 15
    ? value
    : ""
}

function SectionTitle({
  children,
  id
}: {
  children: ReactNode
  id?: string
}) {
  return (
    <h2
      id={id}
      className={`${heading} mb-3 flex items-center gap-2 scroll-mt-24`}
    >
      <span className="h-4 w-1 rounded-full bg-[#C9A227]" />
      {children}
    </h2>
  )
}


const propertyOverviewIcons: Record<string, LucideIcon> = {
  "Property Category": House,
  "Property Type": House,
  "Purpose": Tag,
  "Area": Ruler,
  "Land Area": Ruler,
  "Covered Area": Ruler,
  "Bedrooms": BedDouble,
  "Bathrooms": Bath,
  "Floors": Layers3,
  "Floor Level": Layers3,
  "Parking": CarFront,
  "Furnishing": Sofa,
  "Possession": KeyRound,
  "Development Status": LandPlot,
  "Road Width": Route,
  "Road Access": Route,
  "Frontage": Ruler,
  "Irrigation": Droplets,
  "Water Source": Droplets,
  "Power Supply": Info,
  "File Status": Info,
  "Transfer Status": KeyRound,
  "Washroom": Bath,
  "Meeting Rooms": House,
  "Clear Height": Ruler,
  "Loading Access": Warehouse,
  "Room Type": House,
  "Bathroom Type": Bath
};

function DataRow({
  label,
  value
}: {
  label: string
  value: string
}) {
  const Icon = propertyOverviewIcons[label] ?? Info;

  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-secondary/40">
      <div className="flex min-w-0 items-center gap-2.5">
        <Icon
          className="size-4 shrink-0 text-[#B58A2A]"
          strokeWidth={1.8}
          aria-hidden="true"
        />

        <span className="text-xs text-muted-foreground sm:text-sm">
          {label}
        </span>
      </div>

      <span className="max-w-[55%] break-words text-right text-xs font-semibold text-foreground sm:text-sm">
        {value}
      </span>
    </div>
  )
}


function formatPKRCompact(amount: number, fallback: string) {
  if (!Number.isFinite(amount) || amount <= 0) {
    return fallback
  }

  const format = (value: number) =>
    value.toLocaleString("en-PK", {
      maximumFractionDigits: 2
    })

  if (amount >= 10000000) {
    return "PKR " + format(amount / 10000000) + " Crore"
  }

  if (amount >= 100000) {
    return "PKR " + format(amount / 100000) + " Lakh"
  }

  return "PKR " + format(amount)
}

export default function PropertyDetailExperience({
  property,
  mediaItems,
  activeMedia,
  onMediaChange,
  onPrevious,
  onNext,
  statusLabel,
  priceLabel,
  mapUrl
}: Props) {
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [descriptionOpen, setDescriptionOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [reportReason, setReportReason] = useState("Incorrect information")
  const [reportText, setReportText] = useState("")
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phoneInput, setPhoneInput] = useState("")
  const [message, setMessage] = useState(
    `Hello, I am interested in ${property.title}.`
  )
  const [role, setRole] = useState("Buyer/Tenant")
  const [notifySimilar, setNotifySimilar] = useState(false)
  const [contactFeedback, setContactFeedback] = useState("")

  const [down, setDown] = useState("25")
  const [rate, setRate] = useState("")
  const [years, setYears] = useState("")

  const details = property.propertyDetails ?? {}
  const category = property.propertyType
  const subtype = property.propertySubtype?.trim() ||
    (fieldsBySubtype[category] ? category : "")

  const area = property.area ||
    (property.size > 0
      ? `${property.size} ${property.sizeUnit}`
      : "")

  const location = [
    property.location,
    property.city
  ].filter(Boolean)
    .filter((value, index, list) => list.indexOf(value) === index)
    .join(", ")

  const specNames = fieldsBySubtype[subtype] ?? []

  const specs = specNames.map(label => {
    let value = readDetail(details, label)

    if (!value && label === "Bedrooms" && property.bedrooms > 0) {
      value = String(property.bedrooms)
    }
    if (!value && label === "Bathrooms" && property.bathrooms > 0) {
      value = String(property.bathrooms)
    }
    if (!value && label === "Parking") {
      value = property.parkingCapacity
    }
    if (!value && ["Floors","Floor Level"].includes(label)) {
      value = property.floor
    }
    if (!value && label === "Furnishing" && category !== "Plot") {
      value = property.furnishing
    }

    return { label, value }
  }).filter(item =>
    item.value &&
    !["N/A","undefined","null"].includes(item.value)
  )

  // Show additional fields saved for this exact category and subtype.
  // Avoid leaking internal metadata or values from another subtype.
  const currentSelection = `${category}::${subtype}`
  const hasMatchingDetails =
    !details.selectionKey || details.selectionKey === currentSelection

  const normalizedLabel = (value: string) =>
    value.toLowerCase().replace(/[^a-z0-9]/g, "")

  const existingLabels = new Set(
    specs.map(item => normalizedLabel(item.label))
  )

  const extraSpecs = hasMatchingDetails
    ? Object.entries(details)
        .filter(([key, value]) => {
          const normalized = normalizedLabel(key)

          if (
            [
              "selectionkey",
              "amenities",
              "installments",
              "contact",
              "contactnumber",
              "phone",
              "email",
              "ownerid",
              "propertyid",
              "images",
              "imageurls",
              "videourl",
              "latitude",
              "longitude",
              "coordinates"
            ].includes(normalized)
          ) return false

          if (existingLabels.has(normalized)) return false

          if (typeof value === "string") {
            return value.trim().length > 0
          }

          if (typeof value === "number") {
            return Number.isFinite(value)
          }

          return typeof value === "boolean"
        })
        .map(([key, value]) => ({
          label: key
            .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
            .replace(/[_-]+/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase()),
          value:
            typeof value === "boolean"
              ? (value ? "Yes" : "No")
              : typeof value === "number"
                ? value.toLocaleString("en-PK")
                : String(value)
        }))
    : []

  const overview = [
    { label: "Property Category", value: category },
    { label: "Property Type", value: subtype },
    { label: "Purpose", value: property.purpose },
    { label: "Area", value: area },
    ...((["House", "Apartment", "Commercial"].includes(category) &&
      (readDetail(details, "condition") || property.condition?.trim()))
      ? [{
          label: "Condition",
          value: readDetail(details, "condition") || property.condition
        }]
      : []),
    ...specs,
    ...extraSpecs
  ].filter(item => item.value)

  const amenities = Array.isArray(details.amenities)
    ? details.amenities.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0
      )
    : []

  const installments = details.installments === true
  const isSale = property.purpose.toLowerCase() === "sale"

  const current = mediaItems[activeMedia] ?? mediaItems[0]
  const images = mediaItems
    .map((item, index) => ({ ...item, index }))
    .filter(item => item.type === "image")
  const hasVideo = mediaItems.some(item => item.type === "video")

  const number = normalizePhone(
    property.contactNumber ||
    display(details.contactNumber) ||
    display(details.contact) ||
    ""
  )
  const callUrl = number ? `tel:+${number}` : ""

  const sellerEmail =
    property.contactEmail &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(property.contactEmail)
      ? property.contactEmail
      : ""

  const whatsappUrl = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(
        `Hello, I am interested in ${property.title} (ID: ${property.propertyId}).`
      )}`
    : ""

  const coords =
    typeof property.latitude === "number" &&
    typeof property.longitude === "number"
      ? `${property.latitude},${property.longitude}`
      : ""

  const mapQuery = coords || location
  const embedUrl = mapQuery
    ? `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`
    : ""

  const price = property.price > 0
    ? property.price
    : property.priceLacs > 0
      ? property.priceLacs * 100000
      : 0

  const downPct = Number(down)
  const interest = Number(rate)
  const term = Number(years)

  const financeValid =
    price > 0 &&
    rate.trim() !== "" &&
    years.trim() !== "" &&
    Number.isFinite(downPct) &&
    downPct >= 0 &&
    downPct < 100 &&
    interest >= 0 &&
    term > 0 &&
    term <= 50

  const principal = price * (1 - downPct / 100)
  const months = term * 12
  const monthlyRate = interest / 1200

  const monthlyPayment = financeValid
    ? monthlyRate === 0
      ? principal / months
      : principal * monthlyRate /
        (1 - Math.pow(1 + monthlyRate, -months))
    : null

  const ownerName = property.ownerName?.trim() || ""
  const agencyName = property.agencyName?.trim() || ""
  const ownerRating =
    typeof property.ownerRating === "number" &&
    property.ownerRating > 0 &&
    property.ownerRating <= 5
      ? property.ownerRating
      : null

  const imageCount = images.length

  function focusContact() {
    setChatOpen(true)
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          url: window.location.href
        })
      } catch {
        // User cancelled sharing.
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
      } catch {
        window.prompt("Copy property link:", window.location.href)
      }
    }
  }

  function saveProperty() {
    const key = "pv-property-saved-local"
    try {
      const previous = JSON.parse(localStorage.getItem(key) || "[]")
      const ids: string[] = Array.isArray(previous) ? previous : []
      const identifier = property.slug || property.id
      const nextSaved = !saved

      localStorage.setItem(
        key,
        JSON.stringify(
          nextSaved
            ? [...new Set([...ids, identifier])]
            : ids.filter(id => id !== identifier)
        )
      )
      setSaved(nextSaved)
    } catch {
      setSaved(!saved)
    }
  }

  
function sendInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const recipientEmail = sellerEmail || "support@plotvisitor.com"

    const subject = "Property Inquiry - " + property.propertyId

    const body = [
      "Property: " + property.title,
      "Property ID: " + property.propertyId,
      "Name: " + name,
      "Email: " + email,
      "Phone: " + phoneInput,
      "Role: " + role,
      "Similar properties: " + (notifySimilar ? "Yes" : "No"),
      "",
      message
    ].join("\n")

    setContactFeedback(
      "Gmail will open with your inquiry. Review it and click Send in Gmail."
    )

    window.location.assign(
      "https://mail.google.com/mail/?view=cm&fs=1" +
      "&to=" + encodeURIComponent(recipientEmail) +
      "&su=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body)
    )
  }

  function reportListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const text = [
      `Property report`,
      `Property ID: ${property.propertyId}`,
      `Reason: ${reportReason}`,
      `Details: ${reportText}`,
      `Property: ${window.location.href}`
    ].join("\n")

    // Handoff to the existing support page.
    // Report submission must be integrated with the real support system.
    const params = new URLSearchParams({
      subject: "Property Listing Report",
      message: text
    })

    try {
      navigator.clipboard.writeText(text).catch(() => {})
    } catch {
      // Clipboard unavailable.
    }

    window.location.href =
      `/portal/account/support?${params.toString()}`
  }

  return (
    <div className="pv-standard min-w-0 space-y-3 pb-10">

      {/* TOP ACTION BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/portal/properties" className="hover:text-[#102B4D]">
            Properties
          </Link>
          <span>/</span>
          {property.city && (
            <>
              <span>{property.city}</span>
              <span>/</span>
            </>
          )}
          <span>{subtype || category}</span>
        </nav>

        <div className="flex flex-wrap gap-1.5">
          

          <button type="button" onClick={saveProperty} className={outline}>
            <Heart className={`size-3.5 ${saved ? "fill-red-500 text-red-500" : ""}`} />
            {saved ? "Saved" : "Save"}
          </button>

          <button type="button" onClick={share} className={outline}>
            <Share2 className="size-3.5" />
            {copied ? "Copied" : "Share"}
          </button>

          <PropertyCompareButton propertyId={property.propertyId || property.id} className={outline} />
          <button
            type="button"
            onClick={() => window.print()}
            className={outline}
          >
            <Printer className="size-3.5" />
            Print
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className={`${outline} text-red-600`}
          >
            <Flag className="size-3.5" />
            Report
          </button>
        </div>
      </div>

      {/* HEADING AND MAIN PROPERTY FACTS */}
      <header className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-green-700 px-3 py-1 text-[11px] font-bold text-white">
              {isSale ? "For Sale" : "For Rent"}
            </span>

            {subtype && (
              <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold">
                {subtype}
              </span>
            )}

            {area && (
              <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold">
                {area}
              </span>
            )}
          </div>

          <h1 className="text-xl font-bold leading-tight text-[#102B4D] dark:text-foreground sm:text-xl lg:text-[23px]">
            {property.title}
          </h1>

          {location && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-4 shrink-0" />
              {location}
            </p>
          )}

          
<div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
  {property.propertyId && (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-foreground">
      <Hash className="size-3.5 text-[#B58A2A]" />
      <span className="text-muted-foreground">ID:</span>
      <span className="font-medium">{property.propertyId}</span>
    </span>
  )}

  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-foreground">
    <ShieldCheck className="size-3.5 text-[#2E7D32]" />
    <span className="font-medium">{statusLabel}</span>
  </span>
</div>
        </div>

        <p className="shrink-0 text-xl font-extrabold text-[#B58A2A] lg:text-2xl">
          {formatPKRCompact(price, priceLabel)}
        </p>
      </header>

      {/* FULL WIDTH PROPERTY GALLERY */}
{/* IMAGE MOSAIC */}
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className={`grid h-[210px] min-h-0 gap-1 sm:h-[280px] lg:h-[360px] ${
              imageCount > 1
                ? "grid-cols-[minmax(0,1fr)_27%]"
                : "grid-cols-1"
            }`}>
              <div className="relative flex h-full min-h-0 items-center justify-center overflow-hidden bg-[#111827]">
                {current?.type === "image" ? (
                  <img
                    src={current.src}
                    alt={property.title}
                    className="h-full w-full object-cover object-center"
                  />
                ) : current?.type === "video" ? (
                  <video
                    key={current.src}
                    src={current.src}
                    controls
                    playsInline
                    onEnded={onNext}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white/70">
                    <Building2 className="size-10" />
                    <span className="text-sm">No property images uploaded</span>
                  </div>
                )}

                {/* PV_DETAIL_WATERMARK_V1: Main image */}
                {current?.type === "image" && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
                  >
                    <Image
                      src="/pv-logo-footer.png"
                      alt=""
                      width={90}
                      height={70}
                      className="h-auto w-[65px] object-contain opacity-30 sm:w-[80px]"
                    />
                  </div>
                )}

                {mediaItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={onPrevious}
                      aria-label="Previous media"
                      className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg"
                    >
                      <ChevronLeft className="size-5" />
                    </button>

                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next media"
                      className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </>
                )}

                {current && (
                  <div className="absolute bottom-2 left-2 rounded-lg bg-black/70 px-2.5 py-1 text-xs text-white">
                    {activeMedia + 1} / {mediaItems.length}
                  </div>
                )}

                {current && (
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(true)}
                    className="absolute bottom-2 right-2 flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  >
                    <Maximize2 className="size-4" />
                    View all
                  </button>
                )}
              </div>

              {imageCount > 1 && (
                <div className="grid h-full min-h-0 grid-rows-2 gap-1 overflow-hidden">
                  {images.slice(1,3).map((item, index) => (
                    <button
                      type="button"
                      key={item.index}
                      onClick={() => onMediaChange(item.index)}
                      className="relative min-h-0 h-full overflow-hidden bg-muted"
                    >
                      <img
                        src={item.src}
                        alt={`Property image ${index + 2}`}
                        className="absolute inset-0 size-full object-cover"
                      />

                      {index === 1 && imageCount > 3 && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xl font-bold text-white">
                          +{imageCount - 3}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 border-t border-border p-2">
              <button
                type="button"
                className={outline}
                onClick={() => {
                  const index = mediaItems.findIndex(m => m.type === "image")
                  if (index >= 0) onMediaChange(index)
                }}
              >
                <Images className="size-4" /> Photos
              </button>

              {hasVideo && (
                <button
                  type="button"
                  className={outline}
                  onClick={() => {
                    const index = mediaItems.findIndex(m => m.type === "video")
                    if (index >= 0) onMediaChange(index)
                  }}
                >
                  <Video className="size-4" /> Video Tour
                </button>
              )}

              {embedUrl && (
                <a className={outline} href="#pv-location">
                  <MapPin className="size-4" /> Map
                </a>
              )}
            </div>
          </section>

          
{/* GALLERY AND RIGHT SIDEBAR */}
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_290px] 2xl:grid-cols-[minmax(0,1fr)_320px]">

        <main className="min-w-0 space-y-4">

          {/* SECTION NAVIGATION */}
          <nav className="flex gap-4 overflow-x-auto border-b border-border pb-3 text-xs font-medium sm:gap-6">
            <a href="#pv-overview" className="whitespace-nowrap text-[#102B4D] dark:text-foreground">
              Overview
            </a>
            {property.description.trim() && (
              <a href="#pv-description" className="whitespace-nowrap">
                Description
              </a>
            )}
            {embedUrl && (
              <a href="#pv-location" className="whitespace-nowrap">
                Location
              </a>
            )}
            
          </nav>

          {/* PROPERTY OVERVIEW */}
          <section className={panel}>
            <SectionTitle id="pv-overview">Property Overview</SectionTitle>

            <div className="grid gap-x-6 sm:grid-cols-2">
              {overview.map(item => (
                <DataRow
                  key={item.label}
                  label={item.label}
                  value={item.value}
                />
              ))}
            </div>
          </section>

          {/* INSTALLMENT INFORMATION */}
          {installments && isSale && (
            <section className={panel}>
              <SectionTitle>Installment Plan</SectionTitle>
              <div className="rounded-lg border border-[#C9A227]/30 bg-[#C9A227]/10 p-3">
                <p className="text-sm font-semibold">
                  Available on installments
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Contact the seller for actual payment terms.
                </p>
              </div>
            </section>
          )}

          {/* AMENITIES */}
          {amenities.length > 0 && (
            <section className={panel}>
              <SectionTitle>Features & Amenities</SectionTitle>

              <div className="flex flex-wrap gap-2">
                {amenities.map(item => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-2 text-xs font-medium"
                  >
                    <Check className="size-3.5 text-[#2E7D32]" />
                    {item}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* DESCRIPTION */}
          {property.description.trim() && (
            <section className={panel}>
              <SectionTitle id="pv-description">
                Property Description
              </SectionTitle>

              <p className={`whitespace-pre-line text-sm leading-7 text-muted-foreground ${
                descriptionOpen ? "" : "line-clamp-5"
              }`}>
                {property.description}
              </p>

              {property.description.length > 260 && (
                <button
                  type="button"
                  onClick={() => setDescriptionOpen(!descriptionOpen)}
                  className="mt-3 text-xs font-semibold text-[#102B4D] dark:text-foreground"
                >
                  {descriptionOpen ? "Show less" : "Read more"}
                </button>
              )}
            </section>
          )}

          {/* LOCATION */}
          {embedUrl && (
            <section className={panel}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <SectionTitle id="pv-location">
                  Location & Nearby
                </SectionTitle>

                {mapUrl && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs font-semibold text-[#102B4D] dark:text-foreground"
                  >
                    Google Maps
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-border">
                <iframe
                  title="Property location"
                  src={embedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-60 w-full sm:h-72"
                />
              </div>



              <p className="mt-2 text-xs text-muted-foreground">
                {coords
                  ? "Location based on saved listing coordinates."
                  : "Showing the listed area; exact coordinates were not provided."}
              </p>

              {location && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "Schools",
                    "Hospitals",
                    "Markets",
                    "Parks",
                    "Mosques"
                  ].map(place => (
                    <a
                      key={place}
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place} near ${location}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={outline}
                    >
                      {place}
                      <ExternalLink className="size-3" />
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}

          </main>

        {/* CONTACT FORM AND OWNER */}
        <aside className="min-w-0 space-y-3">

          {/* GET IN TOUCH */}
          <section
            id="pv-contact"
            className="scroll-mt-20 overflow-hidden rounded-xl border border-border bg-card shadow-sm"
          >
            <div className="bg-[#102B4D] px-3 py-3 text-center text-white">
              <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-xl bg-white">
                <Building2 className="size-6 text-[#102B4D]" />
              </div>
              <h2 className="text-base font-bold">Get in Touch</h2>
              <p className="mt-1 text-xs text-white/80">
                Contact the property seller
              </p>
            </div>

            <div className="space-y-2.5 p-3">
              


<div className="grid grid-cols-2 gap-3">

  {number ? (
    <a
      href={callUrl}
      aria-label="Call property seller"
      className="group flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-[#F0FDF4] px-3 py-2 text-sm font-bold text-[#15803D] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#DCFCE7] hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-[#DCFCE7] transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none">
        <Phone className="size-4" />
      </span>
      Call
    </a>
  ) : (
    
<a
  href="tel:+923297675682"
  aria-label="Call Plot Visitor Support"
  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-[#F0FDF4] px-3 py-2 text-sm font-bold text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
>
  <Phone className="size-4" />
  Call Support
</a>
  )}

  {number ? (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact seller on WhatsApp"
      className="group flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-3 py-2 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#15803D] hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
    >
      <MessageCircle className="size-5 transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none" />
      WhatsApp
    </a>
  ) : (
    
<a
  href={`https://wa.me/923297675682?text=${encodeURIComponent(
    `Hello Plot Visitor Support, I am interested in ${property.title} (ID: ${property.propertyId}).`
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  aria-label="WhatsApp Plot Visitor Support"
  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#15803D]"
>
  <MessageCircle className="size-5" />
  WhatsApp Support
</a>
  )}

</div>

{contactFeedback && (
  <p role="status" className="rounded-lg bg-secondary px-3 py-2 text-xs text-foreground">
    {contactFeedback}
  </p>
)}

<form onSubmit={sendInquiry} className="space-y-3">
                <input
                  className={input}
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  required
                />

                <input
                  className={input}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                />

                <input
                  className={input}
                  type="tel"
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value)}
                  placeholder="Phone number"
                />

                <textarea
                  id="pv-contact-message"
                  className={`${input} min-h-28 resize-y`}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  required
                />

                <label className="flex items-start gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={notifySimilar}
                    onChange={e => setNotifySimilar(e.target.checked)}
                    className="mt-0.5"
                  />
                  Include my interest in similar properties in this inquiry
                </label>

                <div>
                  <p className="mb-2 text-xs font-semibold">
                    I am a:
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {["Buyer/Tenant","Agent","Other"].map(option => (
                      <label
                        key={option}
                        className="flex items-center gap-1.5 text-xs"
                      >
                        <input
                          type="radio"
                          name="pv-role"
                          checked={role === option}
                          onChange={() => setRole(option)}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>

                

<button
  type="submit"
  className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D68] hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
>
  <Mail className="size-5 transition-transform duration-200 group-hover:scale-110 motion-reduce:transform-none" />
  {sellerEmail ? "Email Seller via Gmail" : "Email Support via Gmail"}
</button>


{contactFeedback && (
  <p role="status" className="rounded-lg bg-secondary px-3 py-2 text-xs text-foreground">
    {contactFeedback}
  </p>
)}


                <p className="text-[11px] leading-5 text-muted-foreground">
                  Your email app will open for sending. The inquiry is not automatically stored in Plot Visitor.
                </p>
              </form>
            </div>
          </section>


          {/* OWNER PROFILE */}
          <section className={panel}>
            <SectionTitle>Property Owner</SectionTitle>

            <div className="flex items-center gap-3">
              {property.ownerAvatar ? (
                <img
                  src={property.ownerAvatar}
                  alt={ownerName || "Seller"}
                  className="size-16 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
                  <UserRound className="size-9 text-muted-foreground" />
                </div>
              )}

              <div className="min-w-0">
                <h3 className="font-bold text-[#102B4D] dark:text-foreground">
                  {ownerName || "Listing Owner"}
                </h3>

                {ownerRating !== null && (
                  <div className="mt-1 flex items-center gap-1 text-sm">
                    <Star className="size-4 fill-[#C9A227] text-[#C9A227]" />
                    <span>{ownerRating.toFixed(1)}</span>
                    {typeof property.ownerReviewCount === "number" && (
                      <span className="text-muted-foreground">
                        ({property.ownerReviewCount} reviews)
                      </span>
                    )}
                  </div>
                )}

                {property.ownerProfileUrl?.startsWith("/") && (
                  <Link
                    href={property.ownerProfileUrl}
                    className="mt-2 inline-block text-xs font-semibold text-[#102B4D] dark:text-foreground"
                  >
                    View Profile
                  </Link>
                )}
              </div>
            </div>

            {agencyName && (
              <div className="mt-4 rounded-xl border border-border bg-secondary/50 p-4 text-center">
                <Building2 className="mx-auto size-8 text-[#C9A227]" />
                <h4 className="mt-2 font-bold">{agencyName}</h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Listed Agency
                </p>
              </div>
            )}

            {property.responseTime && (
              <div className="mt-4 flex justify-between gap-3 border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  Response time
                </span>
                <span className="font-semibold">
                  {property.responseTime}
                </span>
              </div>
            )}

            {!ownerName && !agencyName && (
              <p className="mt-3 text-xs text-muted-foreground">
                Additional owner profile information is not
                available in this listing.
              </p>
            )}
          </section>
        </aside>
      </div>

      {/* MORE LISTINGS BY SAME AGENT */}
      <MoreAgentListings
        ownerId={property.ownerId || ""}
        currentId={property.id}
        currentSlug={property.slug}
        currentPropertyId={property.propertyId}
      />

      {/* FULLSCREEN GALLERY */}
      {galleryOpen && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property gallery"
          className="fixed inset-0 z-[100] flex flex-col bg-black/95 p-4 text-white"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm">
              {activeMedia + 1} / {mediaItems.length}
            </span>
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              aria-label="Close gallery"
              className="rounded-full bg-white/10 p-2"
            >
              <X />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            {current.type === "image" ? (
              <img
                src={current.src}
                alt={property.title}
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <video
                src={current.src}
                controls
                playsInline
                className="max-h-full max-w-full"
              />
            )}

            {/* PV_DETAIL_WATERMARK_V1: Fullscreen image */}
            {current.type === "image" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
              >
                <Image
                  src="/pv-logo-footer.png"
                  alt=""
                  width={90}
                  height={70}
                  className="h-auto w-[65px] object-contain opacity-30 sm:w-[80px]"
                />
              </div>
            )}

            {mediaItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={onPrevious}
                  aria-label="Previous media"
                  className="absolute left-0 rounded-full bg-white/10 p-2"
                >
                  <ChevronLeft />
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next media"
                  className="absolute right-0 rounded-full bg-white/10 p-2"
                >
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      
{/* AGENT CONTACT POPUP */}
{chatOpen && (
  <div
    id="pv-agent-chat-dialog"
    role="dialog"
    aria-modal="true"
    aria-label="Chat with property agent"
    className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
  >
    <div className="w-full max-w-md overflow-hidden rounded-2xl bg-card text-foreground shadow-2xl">

      <div className="flex items-center justify-between bg-[#102B4D] p-4 text-white">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
            <MessageCircle className="size-5" />
          </span>
          <div>
            <h2 className="font-bold">Chat with Agent</h2>
            <p className="text-xs text-white/75">
              {ownerName || "Property Seller"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setChatOpen(false)}
          aria-label="Close agent chat"
          className="rounded-full p-2 transition hover:bg-white/15"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="space-y-4 p-4">
        <div className="rounded-xl bg-secondary/70 p-3">
          <p className="line-clamp-2 text-sm font-semibold">
            {property.title}
          </p>
          <p className="mt-1 font-bold text-[#B58A2A]">
            {formatPKRCompact(price, priceLabel)}
          </p>
          {property.propertyId && (
            <p className="mt-1 text-xs text-muted-foreground">
              Property ID: {property.propertyId}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border p-3">
          <p className="mb-2 text-xs text-muted-foreground">
            Your message to the seller
          </p>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={4}
            placeholder="Write a property inquiry..."
            className="w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {number ? (
            <a
              href={callUrl}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#16A34A] bg-[#F0FDF4] text-sm font-semibold text-[#15803D] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
            >
              <Phone className="size-4" /> Call
            </a>
          ) : (
            <span className="flex items-center justify-center rounded-xl bg-muted p-2 text-xs text-muted-foreground">
              Call unavailable
            </span>
          )}

          {number ? (
            <button
              type="button"
              onClick={() => {
                const text = message.trim() || ("Hello, I am interested in " + property.title)
                window.open(
                  "https://wa.me/" + number +
                  "?text=" + encodeURIComponent(
                    text + "\nProperty ID: " + property.propertyId
                  ),
                  "_blank",
                  "noopener,noreferrer"
                )
              }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#15803D] hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
            >
              <MessageCircle className="size-4" /> WhatsApp
            </button>
          ) : (
            <span className="flex items-center justify-center rounded-xl bg-muted p-2 text-xs text-muted-foreground">
              WhatsApp unavailable
            </span>
          )}
        </div>

        {sellerEmail && (
          <button
            type="button"
            onClick={() => {
              const subject = "Property Inquiry - " + property.propertyId
              window.location.href =
                "mailto:" + sellerEmail +
                "?subject=" + encodeURIComponent(subject) +
                "&body=" + encodeURIComponent(message)
            }}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-4 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#173D68] hover:shadow-md active:scale-[0.98] motion-reduce:transform-none"
          >
            <Mail className="size-4" /> Send via Email
          </button>
        )}

        {!number && !sellerEmail && (
          <p className="text-center text-xs text-muted-foreground">
            Seller contact information is not available for this listing.
          </p>
        )}

        <p className="text-center text-xs text-muted-foreground">
          Your message opens WhatsApp or your email application.
          In-app messaging is not connected yet.
        </p>
      </div>
    </div>
  </div>
)}

{/* REPORT DIALOG */}
      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Report listing"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
        >
          <form
            onSubmit={reportListing}
            className="w-full max-w-md space-y-4 rounded-2xl bg-card p-5 text-foreground shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className={heading}>Report This Listing</h2>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close report form"
              >
                <X className="size-5" />
              </button>
            </div>

            <label className="block text-sm">
              Reason
              <select
                className={`${input} mt-1`}
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
              >
                <option>Incorrect information</option>
                <option>Duplicate listing</option>
                <option>Suspected fraud</option>
                <option>Inappropriate content</option>
                <option>Other</option>
              </select>
            </label>

            <label className="block text-sm">
              Additional details
              <textarea
                className={`${input} mt-1 min-h-28`}
                value={reportText}
                onChange={e => setReportText(e.target.value)}
                placeholder="Describe the issue"
                required
              />
            </label>

            <p className="text-xs text-muted-foreground">
              Continue to Plot Visitor Support to submit
              your report. Your report details will also be copied.
            </p>

            <button type="submit" className={`${navy} w-full`}>
              Continue to Support
            </button>
          </form>
        </div>
      )}
    </div>
  )
}


