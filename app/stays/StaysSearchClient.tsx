"use client"

import ActiveReservationBanner from "@/components/short-stay/ActiveReservationBanner"
import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"

/* PV_COMPACT_STAY_GRID_MOBILE_V1 */
/* PV_STAYS_COMPACT_LIST_MOBILE_V1 */
/* PV_STAYS_EXPLORER_V4: Approved Smart Stay search and split-screen map. */
import MobileSafeSelect from "@/components/shared/MobileSafeSelect"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { APIProvider, Map, Marker, InfoWindow, useMapsLibrary } from "@vis.gl/react-google-maps"
import { ArrowRight, Bath, BedDouble, CalendarDays, ChevronDown, Heart, Home, List, MapPin, MapPinned, RotateCcw, Search, ShieldCheck, SlidersHorizontal, Users, X, LayoutGrid } from "lucide-react"
import { demoStays, formatPkr, stayAmenities, type Amenity, type DemoStay } from "@/lib/stays-demo"
import { staysFirebaseEnabled, type StayListing } from "@/lib/stays-domain"
import { searchStayAvailability, getStayReviewSummary } from "@/lib/firebase/reservations"
import type { SmartStayPlan } from "@/lib/smart-stays-domain"
import { watchApprovedStays } from "@/lib/firebase/stays"
import SmartStaySearchBar from "./SmartStaySearchBar"

const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
const amenityOptions = [...stayAmenities, "Pool", "Garden", "Heating", "Elevator", "Shared kitchen", "Washing machine", "Self check-in"]
const planOptions = [{ id: "hourly", label: "Hourly" }, { id: "nightly", label: "Nightly" }, { id: "day24", label: "24-hour" }, { id: "weekly", label: "Weekly" }, { id: "monthly", label: "Monthly" }] as const

type PublicStay = {
  id: string; title: string; city: string; area: string; category: string; accommodation: string;
  image: string; bedrooms: number; bathrooms: number; beds: number; guests: number; price: number;
  amenities: string[]; description: string; images: string[]; highlights: string[];
  plans: string[]; petFriendly: boolean | null; privateBathroom: boolean | null;
  bookingMode: string; cancellation: string; isDemo: boolean
}

type ViewMode = "grid" | "list" | "map"
type Coordinate = { lat: number; lng: number }

function fromSample(stay: DemoStay): PublicStay {
  return { id: stay.id, title: stay.title, city: stay.city, area: stay.area, category: stay.category,
    accommodation: stay.category === "Private room" || stay.category === "Single room" ? "private" : "entire",
    image: stay.image, bedrooms: stay.beds, beds: stay.beds, bathrooms: stay.baths, guests: stay.guests,
    price: stay.price, amenities: stay.amenities, description: stay.blurb, images: stay.images,
    highlights: [], plans: ["nightly"], petFriendly: null,
    privateBathroom: stay.bathroomAccess === "Private" ? true : stay.bathroomAccess === "Shared" ? false : null,
    bookingMode: "", cancellation: "", isDemo: true }
}
function fromApproved(stay: StayListing): PublicStay {
  const smart = stay.smartStay
  const gallery = smart?.photoTour?.length ? [...smart.photoTour].sort((a,b)=>a.order-b.order) : []
  const cover = gallery.find(p => p.isCover)?.url || gallery[0]?.url || stay.imageUrls[0] || "/dummy/prop1.jpg"
  const category = smart?.categoryKey || stay.category
  const planKeys = smart ? Object.keys(smart.pricing.plans).filter(p => smart.pricing.plans[p as keyof typeof smart.pricing.plans]) : ["nightly"]
  const privacy = smart?.rooms.privacy.bathroom?.toString().toLowerCase() || ""
  return { id: stay.id, title: stay.title, city: smart?.location.city || stay.city, area: smart?.location.area || stay.area,
    category, accommodation: smart?.accommodationType || "entire", image: cover,
    bedrooms: smart?.rooms.bedrooms ?? stay.bedrooms, bathrooms: smart?.rooms.bathrooms ?? stay.bathrooms,
    beds: smart?.rooms.beds ?? stay.bedrooms,
    guests: smart ? smart.rooms.adults + smart.rooms.children : stay.maxGuests,
    price: stay.nightlyRatePkr, amenities: smart ? [...smart.rooms.amenities, ...smart.rooms.customAmenities] : stay.amenities,
    description: stay.description, images: gallery.length ? gallery.map(p=>p.url) : stay.imageUrls,
    highlights: smart?.highlights || [], plans: planKeys,
    petFriendly: smart ? smart.pricing.rules.pets : null,
    privateBathroom: privacy.includes("private") ? true : privacy.includes("shared") ? false : null,
    bookingMode: ((stay as StayListing & {ownerBookingPreferences?: {autoBooking?:boolean}}).ownerBookingPreferences?.autoBooking ?? smart?.pricing.autoBooking ?? true) ? "instant" : "request", cancellation: smart?.pricing.cancellation || "", isDemo: false }
}

function StayCard({ stay, view, saved, selected, onSave, onSelect, detailHref }: {
  detailHref: (id:string)=>string;
  stay: PublicStay; view: "grid" | "list" | "map"; saved: boolean; selected: boolean;
  onSave: () => void; onSelect?: () => void
}) {
  const [rating,setRating]=useState<{count:number;average:number|null}|null>(null)
  useEffect(()=>{if(stay.isDemo)return;let alive=true;const el=document.getElementById(`pv-stay-${stay.id}`);if(!el)return;const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();getStayReviewSummary(stay.id).then(v=>{if(alive)setRating(v)}).catch(()=>{})}});observer.observe(el);return()=>{alive=false;observer.disconnect()}},[stay.id,stay.isDemo])
  return <article id={`pv-stay-${stay.id}`} className={`group min-w-0 overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-lg ${selected ? "border-[#B58A2A] ring-2 ring-[#B58A2A]/25" : "border-slate-200"} ${view === "list" ? "grid grid-cols-[38%_minmax(0,1fr)]" : view === "map" ? "sm:grid sm:grid-cols-[38%_1fr]" : ""}`}>
    <div className={`relative overflow-hidden bg-slate-100 ${view === "grid" ? "h-28 min-[400px]:h-32 sm:h-48 xl:h-52" : view === "list" ? "h-full min-h-[185px] sm:min-h-44" : "h-44 sm:h-full sm:min-h-44"}`}>
      <Link href={detailHref(stay.id)} aria-label={`View photos and details for ${stay.title}`} className="absolute inset-0 block">
        <Image src={stay.image} alt={stay.title} fill sizes={view === "grid" ? "(max-width: 640px) 50vw, 33vw" : "(max-width: 640px) 100vw, 300px"} unoptimized={!stay.isDemo || stay.image.startsWith("https://")} className="object-cover transition duration-300 group-hover:scale-[1.035]" />
      </Link>
      <span className="pointer-events-none absolute left-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-[10px] font-bold text-[#102B4D] shadow-sm">{stay.isDemo ? "SAMPLE" : "APPROVED"}</span>
      <button type="button" onClick={onSave} aria-pressed={saved} aria-label={`${saved ? "Unsave" : "Save"} ${stay.title}`} className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/95 shadow-sm"><Heart className={`size-5 ${saved ? "fill-rose-500 text-rose-500" : "text-[#102B4D]"}`} /></button>
    </div>
    <div className="flex min-w-0 flex-col p-2 sm:p-4">
      <div className="flex flex-wrap items-center gap-1.5"><span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">{stay.category}</span>{stay.plans.includes("weekly") && <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] text-amber-800">Weekly rate</span>}</div>
      <Link href={detailHref(stay.id)} className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-[#102B4D] hover:underline sm:mt-2 sm:text-base">{stay.title}</Link>{rating&&rating.average!==null&&<p className="text-[10px] font-semibold text-[#805E19]">★ {rating.average.toFixed(1)} ({rating.count})</p>}
      <div className="mt-1 flex items-start gap-1 text-xs text-slate-500"><MapPin className="mt-0.5 size-3.5 shrink-0" /><span className="line-clamp-1">{stay.area}, {stay.city}</span></div>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-600 sm:mt-3 sm:gap-x-3 sm:gap-y-1.5 sm:text-[11px]"><span className="inline-flex items-center gap-1"><BedDouble className="size-3.5" />{stay.bedrooms} bedrooms</span><span className="inline-flex items-center gap-1"><Bath className="size-3.5" />{stay.bathrooms} baths</span><span className="inline-flex items-center gap-1"><Users className="size-3.5" />{stay.guests} guests</span></div>
      {view !== "grid" && <p className={view === "list" ? "mt-2 hidden text-xs leading-5 text-slate-500 sm:line-clamp-2" : "mt-2 line-clamp-2 text-xs leading-5 text-slate-500"}>{stay.description}</p>}
      <div className={view === "grid" || view === "list" ? "hidden sm:mt-3 sm:flex sm:flex-wrap sm:gap-1.5" : "mt-3 flex flex-wrap gap-1.5"}>{stay.amenities.slice(0,3).map(a => <span key={a} className="rounded bg-slate-50 px-2 py-1 text-[10px] text-slate-600">{a}</span>)}</div>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t border-slate-100 pt-3 sm:mt-3"><div><p className="text-sm font-extrabold text-[#102B4D] sm:text-base">{formatPkr(stay.price)} <span className="text-[10px] font-normal text-slate-500">{stay.plans.includes("nightly")?"/ night":"/ night equivalent"}</span></p><p className="text-[10px] text-slate-400">{stay.isDemo ? "Illustrative rate" : "Host asking rate"}</p></div>{onSelect ? <button type="button" onClick={onSelect} className="rounded-lg border border-[#B58A2A] px-2.5 py-2 text-xs font-bold text-[#805E19]">Locate on map</button> : <Link className="inline-flex items-center gap-1 rounded-lg border border-[#B58A2A] px-2.5 py-2 text-xs font-bold text-[#805E19] hover:bg-amber-50" href={detailHref(stay.id)}>Details <ArrowRight className="size-3.5" /></Link>}</div>
    </div>
  </article>
}

/* PV_MAP_PROPERTY_POPUP_V1 */
function MapWithAreaPins({
  stays,
  selected,
  onSelect,
  onClose,
  saved,
  onSave,
  detailHref,
}: {
  stays: PublicStay[]
  selected: string | null
  onSelect: (id: string) => void
  onClose: () => void
  saved: string[]
  detailHref: (id:string)=>string
  onSave: (id: string) => void
}) {
  const library = useMapsLibrary("geocoding")
  const [coords, setCoords] = useState<Record<string,Coordinate>>({})
  const [notice, setNotice] = useState("")
  const areas = useMemo(() => Array.from(new Set(stays.map(s=>`${s.area}, ${s.city}, Pakistan`))), [stays])
  useEffect(() => {
    if (!library || !areas.length) return
    let cancelled = false
    const geocoder = new library.Geocoder()
    async function locate() {
      const located: Record<string,Coordinate> = {}
      // Only geocode PUBLIC area names. Never use an owner's street address.
      for (const area of areas) {
        try {
          const result = await geocoder.geocode({ address: area })
          if (result.results.length && !cancelled) {
            const p = result.results[0].geometry.location
            located[area] = {lat:p.lat(),lng:p.lng()}
            setCoords(previous=>({...previous,[area]:located[area]}))
          }
        } catch { if (!cancelled) setNotice("Some areas could not be located on the map.") }
      }
    }
    void locate()
    return ()=>{cancelled=true}
  }, [areas,library])
  const selectedStay = stays.find(s=>s.id===selected)
  const center = selectedStay ? coords[`${selectedStay.area}, ${selectedStay.city}, Pakistan`] : undefined
  const locations = stays.map(stay=>({
    stay,
    point: coords[`${stay.area}, ${stay.city}, Pakistan`],
  })).filter((v): v is {stay: PublicStay; point: Coordinate} => Boolean(v.point))

  const selectedPoint = locations.find(
    ({ stay }) => stay.id === selected
  )?.point
  return <div className="relative h-[440px] w-full bg-slate-100 lg:h-[610px]">
    <Map key={center ? `${center.lat.toFixed(4)}-${center.lng.toFixed(4)}` : "overview"} defaultCenter={center || {lat:30.3753,lng:69.3451}} defaultZoom={center ? 12 : 5} gestureHandling="greedy" disableDefaultUI={false} mapTypeControl={false} streetViewControl={false} fullscreenControl={false} className="h-full w-full" aria-label="Short Stay area map">
      {locations.map(({ stay, point }) => (
        <Marker
          key={stay.id}
          position={point}
          title={`${stay.title} - Approximate neighborhood`}
          onClick={() => onSelect(stay.id)}
        />
      ))}

      {selectedStay && selectedPoint && (
        <InfoWindow
          position={selectedPoint}
          onCloseClick={onClose}
          maxWidth={380}
        >
          <div className="w-[min(290px,calc(100vw-32px))] max-w-full overflow-hidden bg-white text-[#102B4D] sm:w-[335px]">
            <div className="flex gap-3">
              <Link
                href={detailHref(selectedStay.id)}
                className="relative block h-[115px] w-[115px] shrink-0 overflow-hidden rounded-xl bg-slate-100"
                aria-label={`View ${selectedStay.title}`}
              >
                <Image
                  src={selectedStay.image}
                  alt={selectedStay.title}
                  fill
                  sizes="115px"
                  unoptimized={!selectedStay.isDemo}
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded bg-amber-50 px-2 py-1 text-[10px] font-bold text-[#926B21]">
                    {selectedStay.isDemo ? "Sample stay" : "Approved listing"}
                  </span>

                  <button
                    type="button"
                    aria-label={saved.includes(selectedStay.id) ? "Remove saved stay" : "Save stay"}
                    aria-pressed={saved.includes(selectedStay.id)}
                    onClick={() => onSave(selectedStay.id)}
                    className="rounded-full border border-slate-200 bg-white p-1.5"
                  >
                    <Heart
                      className={`size-4 ${
                        saved.includes(selectedStay.id)
                          ? "fill-rose-500 text-rose-500"
                          : "text-[#102B4D]"
                      }`}
                    />
                  </button>
                </div>

                <Link
                  href={detailHref(selectedStay.id)}
                  className="mt-2 block line-clamp-2 text-sm font-extrabold leading-snug hover:underline"
                >
                  {selectedStay.title}
                </Link>

                <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                  {selectedStay.area}, {selectedStay.city}
                </p>

                <p className="mt-2 text-[11px] text-slate-600">
                  {selectedStay.bedrooms} bedrooms · {selectedStay.guests} guests
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div>
                <p className="text-base font-extrabold">
                  {formatPkr(selectedStay.price)}
                  <span className="ml-1 text-[10px] font-normal text-slate-500">
                    / night
                  </span>
                </p>
                <p className="text-[10px] text-slate-500">
                  {selectedStay.isDemo ? "Illustrative price" : "Host asking price"}
                </p>
              </div>

              <Link
                href={detailHref(selectedStay.id)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#102B4D] px-3 py-2.5 text-xs font-bold text-white"
              >
                View property
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <p className="mt-2 text-[10px] text-slate-400">
              Approximate neighborhood only, not the exact address.
            </p>
          </div>
        </InfoWindow>
      )}
    </Map>
        {/* PV_MAP_LOCATION_CARD_V1 */}
    {selectedStay && selectedPoint && (
      <div
        role="status"
        aria-label="Selected property map location"
        className="absolute bottom-5 left-4 z-20 w-[min(350px,calc(100%-32px))] rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
      >
        <div className="flex items-start gap-3">
          <Link
            href={detailHref(selectedStay.id)}
            className="relative block size-20 shrink-0 overflow-hidden rounded-lg bg-slate-100"
          >
            <Image
              src={selectedStay.image}
              alt={selectedStay.title}
              fill
              sizes="80px"
              unoptimized={!selectedStay.isDemo}
              className="object-cover"
            />
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <p className="line-clamp-2 text-xs font-extrabold leading-5 text-[#102B4D]">
                {selectedStay.title}
              </p>
              <button
                type="button"
                aria-label="Close location card"
                onClick={onClose}
                className="shrink-0 rounded-md p-1 hover:bg-slate-100"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              <MapPin className="mr-1 inline size-3" />
              {selectedStay.area}, {selectedStay.city}
            </p>
            <p className="mt-1 text-[10px] text-amber-700">
              Approximate neighborhood pin
            </p>
          </div>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-2">
          <p className="text-[10px] text-slate-500">
            Selected map marker coordinates
          </p>
          <p className="mt-1 font-mono text-xs font-semibold text-[#102B4D]">
            {selectedPoint.lat.toFixed(5)}, {selectedPoint.lng.toFixed(5)}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${selectedPoint.lat},${selectedPoint.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#9B7429] underline"
          >
            View pin in Google Maps
          </a>

          <Link
            href={detailHref(selectedStay.id)}
            className="rounded-lg bg-[#102B4D] px-3 py-2 text-xs font-bold text-white"
          >
            View property
          </Link>
        </div>
      </div>
    )}
    <div className="pointer-events-none absolute left-3 top-3 rounded-lg border bg-white/95 px-3 py-2 text-xs font-semibold shadow">Approximate neighborhood locations only</div>
    {notice && <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-white/95 p-2 text-xs text-slate-700">{notice}</div>}

  </div>
}

export default function StaysSearchClient() {
  const [live, setLive] = useState<PublicStay[]>([])
  const [loadError, setLoadError] = useState("")
  const [loading, setLoading] = useState(staysFirebaseEnabled)
  const [query, setQuery] = useState("")
  // PV_STAYS_CITY_FILTER_V1: city and destination are independent.
  const [city, setCity] = useState("")
  const [type, setType] = useState("")
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(1)
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [bedrooms, setBedrooms] = useState(0)
  const [bathrooms, setBathrooms] = useState(0)
  const [amenities, setAmenities] = useState<string[]>([])
  const [plans, setPlans] = useState<string[]>([])
  const [pets, setPets] = useState(false)
  const [privateBath, setPrivateBath] = useState(false)
  const [instant, setInstant] = useState(false)
  const [flexible, setFlexible] = useState(false)
  const [sort, setSort] = useState("recommended")
  const [view, setView] = useState<ViewMode>("grid")
  const [filterOpen, setFilterOpen] = useState(false)
  const [moreAmenities, setMoreAmenities] = useState(false)
  const [limit, setLimit] = useState(24)
  const [selected, setSelected] = useState<string|null>(null)
  /* PV_RECENTLY_VIEWED_STAYS_V2 */
  const [recentlyViewed, setRecentlyViewed] = useState<
    Array<{ id: string; viewedAt: number }>
  >([])
  const [saved, setSaved] = useState<string[]>([])
  const [checkInTime,setCheckInTime]=useState("")
  const [checkOutTime,setCheckOutTime]=useState("")
  const [searchPlan,setSearchPlan]=useState<SmartStayPlan | "">("")
  const [roomQuantity,setRoomQuantity]=useState(1)
  const [verified,setVerified]=useState<{key:string;ids:string[]}|null>(null)
  const [availabilityError,setAvailabilityError]=useState("")
  const [retry,setRetry]=useState(0)
  const catalog = useMemo(()=>staysFirebaseEnabled ? live : demoStays.map(fromSample),[live])
  const hasDates=Boolean(checkIn&&checkOut&&checkInTime&&checkOutTime&&searchPlan)
  const detailHref=(id:string)=>{const path=`/stays/${encodeURIComponent(id)}`;if(!hasDates)return path;return path+'?'+new URLSearchParams({checkIn,checkOut,checkInTime,checkOutTime,plan:searchPlan,guests:String(guests),quantity:String(roomQuantity)}).toString()}
  const dateError=hasDates&&(!Number.isFinite(Date.parse(checkIn+"T"+checkInTime+":00+05:00"))||!Number.isFinite(Date.parse(checkOut+"T"+checkOutTime+":00+05:00"))||Date.parse(checkOut+"T"+checkOutTime+":00+05:00")<=Date.parse(checkIn+"T"+checkInTime+":00+05:00"))
  const candidateKey=JSON.stringify(live.map(s=>s.id).sort())
  const searchKey=JSON.stringify([candidateKey,checkIn,checkOut,checkInTime,checkOutTime,searchPlan,guests,roomQuantity])
  useEffect(()=>{
    if(!staysFirebaseEnabled||!hasDates||dateError)return
    let alive=true,running=false
    async function refresh(){
      if(running)return;running=true
      try{
        const ids:string[]=JSON.parse(candidateKey),found:string[]=[]
        for(let i=0;i<ids.length;i+=20){
          if(!alive)return
          found.push(...await searchStayAvailability({stayIds:ids.slice(i,i+20),checkIn,checkOut,checkInTime,checkOutTime,plan:searchPlan as SmartStayPlan,guests,quantity:roomQuantity}))
        }
        if(alive){setVerified({key:searchKey,ids:found});setAvailabilityError("")}
      }catch{if(alive){setVerified(null);setAvailabilityError("Unable to verify availability. Please retry.")}}finally{running=false}
    }
    const initial=setTimeout(()=>{setAvailabilityError("");void refresh()},350)
    const timer=setInterval(()=>{if(document.visibilityState==="visible")void refresh()},30000)
    const changed=()=>{if(alive){setVerified(null);void refresh()}}
    window.addEventListener("pv-stay-reservation-change",changed)
    window.addEventListener("focus",changed)
    return()=>{alive=false;clearTimeout(initial);clearInterval(timer);window.removeEventListener("pv-stay-reservation-change",changed);window.removeEventListener("focus",changed)}
  },[candidateKey,searchKey,hasDates,dateError,checkIn,checkOut,checkInTime,checkOutTime,searchPlan,guests,roomQuantity,retry])
  const checking=staysFirebaseEnabled&&hasDates&&!dateError&&verified?.key!==searchKey&&!availabilityError


  useEffect(()=>{
    if (!staysFirebaseEnabled) return
    return watchApprovedStays(items=>{setLive(items.filter(item=>{const a=item as StayListing & {active?:boolean;isActive?:boolean;accountStatus?:string};return a.approvalStatus==="approved"&&a.active!==false&&a.isActive!==false&&a.accountStatus!=="inactive"}).map(fromApproved));setLoading(false)}, error=>{setLoadError(error);setLoading(false)})
  },[])
  useEffect(()=>{
    const params = new URLSearchParams(window.location.search)
    const t = window.setTimeout(()=>{
      setCity((params.get("city") || "").trim())
      setQuery((params.get("area") || "").trim())
      setCheckIn(params.get("checkIn") || "")
      setCheckOut(params.get("checkOut") || "")
      setGuests(Math.min(30,Math.max(1,Number(params.get("guests")) || 1)))
    },0)
    return ()=>window.clearTimeout(t)
  },[])
  useEffect(() => {
    function loadRecent() {
      try {
        const key = staysFirebaseEnabled
          ? "pv-recent-stays-live-v1"
          : "pv-recent-stays-demo-v1"

        const parsed: unknown = JSON.parse(
          localStorage.getItem(key) || "[]"
        )

        const entries = Array.isArray(parsed)
          ? parsed.filter((item): item is {
              id: string
              viewedAt: number
            } =>
              item !== null &&
              typeof item === "object" &&
              typeof item.id === "string" &&
              typeof item.viewedAt === "number"
            ).slice(0, 12)
          : []

        setRecentlyViewed(entries)
      } catch {
        setRecentlyViewed([])
      }
    }

    const timer = window.setTimeout(loadRecent, 0)
    window.addEventListener("focus", loadRecent)
    window.addEventListener("pageshow", loadRecent)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("focus", loadRecent)
      window.removeEventListener("pageshow", loadRecent)
    }
  }, [])

  const recentStays = useMemo(() => {
    return recentlyViewed
      .map(entry => ({
        stay: catalog.find(item => item.id === entry.id),
        viewedAt: entry.viewedAt,
      }))
      .filter((entry): entry is {
        stay: PublicStay
        viewedAt: number
      } => Boolean(entry.stay))
  }, [catalog, recentlyViewed])

  function clearRecentStays() {
    try {
      localStorage.removeItem(
        staysFirebaseEnabled
          ? "pv-recent-stays-live-v1"
          : "pv-recent-stays-demo-v1"
      )
    } catch {
      // Local browser storage is optional.
    }

    setRecentlyViewed([])
  }
  const categories = useMemo(()=>Array.from(new Set(catalog.map(s=>s.category))).sort(),[catalog])
  const locations = useMemo(()=>Array.from(new Set(catalog.map(s=>s.city))).sort(),[catalog])
  const availableAmenities = useMemo(()=>Array.from(new Set([...amenityOptions,...catalog.flatMap(s=>s.amenities)])),[catalog])
  const priceError = Number(minPrice || 0)>Number(maxPrice || Infinity)
  const results = useMemo(()=>{
    if (dateError || priceError || (staysFirebaseEnabled&&hasDates&&(verified?.key!==searchKey||availabilityError))) return []
    const q=query.toLocaleLowerCase().trim()
    const selectedCity=city.toLocaleLowerCase().trim()
    const list = catalog.filter(s=>
      (!staysFirebaseEnabled||!hasDates||verified?.ids.includes(s.id)) &&
      (!selectedCity || s.city.trim().toLocaleLowerCase()===selectedCity) &&
      (!q || `${s.title} ${s.area} ${s.city} ${s.category}`.toLocaleLowerCase().includes(q)) &&
      (!type || s.category===type) && (staysFirebaseEnabled&&hasDates||s.guests>=guests) && s.bedrooms>=bedrooms && s.bathrooms>=bathrooms &&
      s.price>=Number(minPrice || 0) && s.price<=Number(maxPrice || Infinity) &&
      amenities.every(a=>s.amenities.some(v=>v.toLowerCase()===a.toLowerCase())) &&
      plans.every(p=>s.plans.includes(p)) && (!pets||s.petFriendly===true) &&
      (!privateBath||s.privateBathroom===true) && (!instant||s.bookingMode==="instant") &&
      (!flexible||s.cancellation==="flexible"))
    if(sort==="low")list.sort((a,b)=>a.price-b.price)
    if(sort==="high")list.sort((a,b)=>b.price-a.price)
    if(sort==="capacity")list.sort((a,b)=>b.guests-a.guests)
    if(sort==="bedrooms")list.sort((a,b)=>b.bedrooms-a.bedrooms)
    return list
  },[catalog,city,query,type,guests,bedrooms,bathrooms,minPrice,maxPrice,amenities,plans,pets,privateBath,instant,flexible,sort,dateError,priceError,hasDates,verified,searchKey,availabilityError])
  function reset() {setCheckIn("");setCheckOut("");setCheckInTime("");setCheckOutTime("");setSearchPlan("");setRoomQuantity(1);setCity("");setQuery("");setType("");setGuests(1);setMinPrice("");setMaxPrice("");setBedrooms(0);setBathrooms(0);setAmenities([]);setPlans([]);setPets(false);setPrivateBath(false);setInstant(false);setFlexible(false);setSort("recommended");setLimit(24)}
  function toggle<T>(current:T[],value:T,set:(items:T[])=>void){set(current.includes(value)?current.filter(x=>x!==value):[...current,value]);setLimit(24)}
  function choose(id:string){setSelected(id);const element=document.getElementById(`pv-stay-${id}`);element?.scrollIntoView({block:"nearest",behavior:"smooth"})}
  /* PV_MAP_ABOVE_FILTERS_V1 */
  const mapPreviewTile = (
    <button
      type="button"
      onClick={() => {
        setFilterOpen(false)
        setView("map")
      }}
      className="group mb-4 block w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-[#B58A2A] hover:shadow-md"
      aria-label="Show properties on map"
    >
      <div
        className="relative flex h-32 items-center justify-center overflow-hidden bg-[#E8EFE9]"
        style={{
          backgroundImage:
            "linear-gradient(32deg, transparent 43%, #ffffff 44%, #ffffff 49%, transparent 50%), linear-gradient(115deg, transparent 39%, #ffffff 40%, #ffffff 46%, transparent 47%), linear-gradient(170deg, transparent 60%, #c4ded5 61%, #c4ded5 65%, transparent 66%)",
          backgroundSize: "130px 110px, 100px 150px, 180px 120px",
        }}
      >
        <span className="absolute left-[20%] top-[23%] size-3 rounded-full border-[3px] border-white bg-[#B58A2A] shadow" />
        <span className="absolute right-[21%] top-[29%] size-3 rounded-full border-[3px] border-white bg-[#102B4D] shadow" />
        <span className="absolute bottom-[26%] left-[55%] size-3 rounded-full border-[3px] border-white bg-[#102B4D] shadow" />
        <span className="relative inline-flex items-center gap-2 rounded-xl bg-[#102B4D] px-5 py-3 text-sm font-bold text-white shadow-lg transition group-hover:bg-[#173D66]">
          <MapPinned className="size-4" />
          Show on map
        </span>
      </div>
      <div className="px-3 py-2 text-center text-[11px] text-slate-500">
        Explore stays by city and neighborhood
      </div>
    </button>
  )
  const filterContent = <div className="space-y-5 text-[#102B4D]">
    <div className="flex items-center justify-between gap-2"><h3 className="text-base font-extrabold">Advanced filters</h3><button onClick={reset} type="button" className="text-xs font-bold text-[#936D20]">Reset all</button></div>
    <section className="border-t pt-4">
      <h4 className="mb-2 text-sm font-bold">Property type</h4>
      <MobileSafeSelect
        aria-label="Filter by property type"
        value={type}
        onChange={e => {
          setType(e.target.value)
          setLimit(24)
        }}
        className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"
      >
        <option value="">All property types</option>
        {categories.map(category => (
          <option key={category} value={category}>{category}</option>
        ))}
      </MobileSafeSelect>
    </section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">City / destination</h4><MobileSafeSelect aria-label="Filter by city" className="w-full rounded-lg border border-slate-200 p-2 text-sm" value={city} onChange={e=>{setCity(e.target.value);setLimit(24)}}><option value="">All destinations</option>{locations.map(c=><option key={c}>{c}</option>)}</MobileSafeSelect></section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">Nightly equivalent price (PKR)</h4><div className="grid grid-cols-2 gap-2"><input aria-label="Minimum nightly price" className="w-full rounded-lg border p-2 text-sm" type="number" min="0" placeholder="Min" value={minPrice} onChange={e=>setMinPrice(e.target.value)}/><input aria-label="Maximum nightly price" className="w-full rounded-lg border p-2 text-sm" type="number" min="0" placeholder="Max" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)}/></div>{priceError&&<p role="alert" className="mt-2 text-xs text-red-600">Maximum must be at least minimum.</p>}</section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">Bedrooms</h4><div className="flex flex-wrap gap-1.5">{[0,1,2,3,4].map(n=><button key={n} type="button" onClick={()=>setBedrooms(n)} className={`rounded-lg border px-2.5 py-2 text-xs ${n===bedrooms?"border-[#B58A2A] bg-amber-50 font-bold":"border-slate-200"}`}>{n===0?"Any":`${n}+`}</button>)}</div></section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">Bathrooms</h4><div className="flex flex-wrap gap-1.5">{[0,1,2,3].map(n=><button key={n} type="button" onClick={()=>setBathrooms(n)} className={`rounded-lg border px-2.5 py-2 text-xs ${n===bathrooms?"border-[#B58A2A] bg-amber-50 font-bold":"border-slate-200"}`}>{n===0?"Any":`${n}+`}</button>)}</div></section>
    <section className="border-t pt-4"><button type="button" onClick={()=>setMoreAmenities(v=>!v)} className="mb-2 flex w-full items-center justify-between text-sm font-bold">Amenities <ChevronDown className={`size-4 ${moreAmenities?"rotate-180":""}`}/></button><div className="space-y-1.5">{availableAmenities.slice(0,moreAmenities?100:6).map(a=><label key={a} className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={amenities.includes(a)} onChange={()=>toggle(amenities,a,setAmenities)} className="accent-[#B58A2A]"/>{a}</label>)}</div></section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">Rental plans</h4>{planOptions.map(p=><label key={p.id} className="mb-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={plans.includes(p.id)} onChange={()=>toggle(plans,p.id,setPlans)} className="accent-[#B58A2A]"/>{p.label}</label>)}</section>
    <section className="border-t pt-4"><h4 className="mb-2 text-sm font-bold">Rules and preferences</h4>{([["Pets allowed",pets,setPets],["Private bathroom",privateBath,setPrivateBath],["Instant-booking preference",instant,setInstant],["Flexible cancellation",flexible,setFlexible]] as const).map(([label,value,setter])=><label key={label} className="mb-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={value} onChange={e=>setter(e.target.checked)} className="accent-[#B58A2A]"/>{label}</label>)}</section>
    <div className="rounded-lg bg-amber-50 p-3 text-[11px] leading-5 text-[#85651D]">Select a complete date, time and rental plan to check availability. Without dates, browse all approved stays.</div>
  </div>
  const filtersCount = amenities.length+plans.length+Number(Boolean(minPrice))+Number(Boolean(maxPrice))+Number(bedrooms>0)+Number(bathrooms>0)+Number(pets)+Number(privateBath)+Number(instant)+Number(flexible)
  return <main className="min-h-screen bg-[#F8F9FB] text-[#102B4D]">
    <div className="mx-auto max-w-[1650px] px-3 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.13em] text-[#A07824]">Plot Visitor / Short Stays</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Explore places to stay</h1><p className="mt-1 text-sm text-slate-500">Discover homes, apartments, rooms and guest stays across Pakistan.</p></div><div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
  <Link href="/stays/requests" className="flex-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-bold text-[#102B4D] hover:bg-slate-50 sm:flex-none">My Bookings</Link>
  <Link href="/stays/host" className="flex-1 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-bold text-[#102B4D] hover:bg-slate-50 sm:flex-none">Host Dashboard</Link>
  <Link href="/stays/host/new/smart" className="pv-stay-add-button w-full rounded-xl bg-[#102B4D] px-4 py-3 text-center text-sm font-bold text-white sm:w-auto">+ Add Short Stay</Link>
</div></div>
      {staysFirebaseEnabled&&<ActiveReservationBanner/>}
      {/* PV_SMART_SEARCH_POPOVERS_V1 */}
      <SmartStaySearchBar
        where={query}
        setWhere={(value) => { setQuery(value); setLimit(24) }}
        checkIn={checkIn}
        setCheckIn={setCheckIn}
        checkOut={checkOut}
        setCheckOut={setCheckOut}
        checkInTime={checkInTime}
        setCheckInTime={setCheckInTime}
        checkOutTime={checkOutTime}
        setCheckOutTime={setCheckOutTime}
        searchPlan={searchPlan}
        setSearchPlan={setSearchPlan}
        guests={guests}
        rooms={roomQuantity}
        setRooms={setRoomQuantity}
        setGuests={(value) => { setGuests(value); setLimit(24) }}
        pets={pets}
        setPets={setPets}
        suggestions={[...new Set(catalog.flatMap((stay) => [stay.city, stay.area]))]}
        filterCount={filtersCount}
        openFilters={() => setFilterOpen(true)}
      />
      <div id="pv-stays-results" className="scroll-mt-24 pt-4"/>
      {dateError&&<p role="alert" className="mb-3 text-sm text-red-700">Choose a checkout after check-in.</p>}
      {hasDates&&availabilityError&&<div role="alert" className="mb-3 rounded bg-red-50 p-3 text-sm text-red-800">{availabilityError} <button className="underline" onClick={()=>{setAvailabilityError("");setRetry(v=>v+1)}}>Retry</button></div>}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold">{results.length} {staysFirebaseEnabled?"approved stays":"sample stays"} to explore</h2><p className="mt-1 text-xs text-slate-500">{staysFirebaseEnabled?"Owner-submitted listings approved by admin":"Illustrative properties only — no bookings or verified availability"}</p></div><div className="flex items-center gap-2"><MobileSafeSelect aria-label="Sort stays" value={sort} onChange={e=>setSort(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2.5 text-xs"><option value="recommended">Recommended</option><option value="low">Price: low first</option><option value="high">Price: high first</option><option value="bedrooms">Most bedrooms</option><option value="capacity">Most guests</option></MobileSafeSelect><div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1"><button type="button" title="Grid view" aria-label="Grid view" aria-pressed={view==="grid"} onClick={()=>setView("grid")} className={`rounded-lg p-2 ${view==="grid"?"bg-amber-100":""}`}><LayoutGrid className="size-4"/></button><button type="button" title="List view" aria-label="List view" aria-pressed={view==="list"} onClick={()=>setView("list")} className={`rounded-lg p-2 ${view==="list"?"bg-amber-100":""}`}><List className="size-4"/></button></div></div></div>
      {loadError&&<p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">Unable to load stays: {loadError}</p>}
      {(loading||checking)?<div className="rounded-xl bg-white p-10 text-sm text-slate-500">{checking?"Checking availability…":"Loading approved properties…"}</div> : view==="map" ? <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md"><div className="flex items-center justify-between gap-2 border-b p-3"><div><h2 className="font-extrabold">Explore on map</h2><p className="text-xs text-slate-500">Select a listing or an approximate neighborhood pin</p></div><button type="button" onClick={()=>setView("grid")} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold"><X className="size-4"/> Close map</button></div><div className="grid min-h-[610px] lg:grid-cols-[220px_minmax(270px,380px)_minmax(0,1fr)]"><aside className="hidden max-h-[76vh] overflow-y-auto border-r p-4 lg:block">{filterContent}</aside><div className="max-h-[76vh] min-h-[350px] space-y-3 overflow-y-auto border-r bg-slate-50 p-3"><h3 className="mb-1 text-sm font-bold">{results.length} matching listings</h3>{results.map(s=><StayCard detailHref={detailHref} key={s.id} stay={s} view="map" selected={selected===s.id} saved={saved.includes(s.id)} onSave={()=>toggle(saved,s.id,setSaved)} onSelect={()=>choose(s.id)}/>)}</div><div className="min-h-[430px] lg:min-h-0">{MAPS_KEY?<APIProvider apiKey={MAPS_KEY}><MapWithAreaPins
  detailHref={detailHref}
  stays={results}
  selected={selected}
  onSelect={choose}
  onClose={() => setSelected(null)}
  saved={saved}
  onSave={(id) => toggle(saved, id, setSaved)}
/></APIProvider>:<div className="flex h-full min-h-[440px] flex-col items-center justify-center gap-3 bg-slate-100 p-6 text-center"><MapPin className="size-8 text-[#B58A2A]"/><h3 className="font-bold">Google Maps key not configured</h3><p className="max-w-sm text-sm text-slate-500">Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to display real map tiles and approximate area-level pins. No fictional property locations are shown.</p>{selected&&<Link className="text-sm font-bold text-[#956C20] underline" href={detailHref(selected)}>Open selected property</Link>}</div>}</div></div></section> : <div className="flex items-start gap-4"><aside className="sticky top-4 hidden w-60 shrink-0 xl:block">{mapPreviewTile}<div className="rounded-xl border border-slate-200 bg-white p-4">{filterContent}</div></aside><div className="min-w-0 flex-1">{results.length ? <div className={view==="grid"?"grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-3":"grid grid-cols-1 gap-4"}>{results.slice(0,limit).map(s=><StayCard detailHref={detailHref} key={s.id} stay={s} view={view} selected={false} saved={saved.includes(s.id)} onSave={()=>toggle(saved,s.id,setSaved)}/>)}</div>:<div className="rounded-xl border bg-white px-4 py-12 text-center"><Home className="mx-auto size-9 text-[#B58A2A]"/><h3 className="mt-3 font-bold">{loadError?"Unable to load stays":catalog.length===0?"No approved stays available":"No stays match your search"}</h3><p className="mt-1 text-sm text-slate-500">{loadError?"Check the connection and try again.":catalog.length===0?"Approved properties will appear here once they are available.":"Try different filters or reset your search."}</p><button onClick={reset} className="mt-4 rounded-lg bg-[#102B4D] px-4 py-2 text-sm text-white">Reset filters</button></div>}<ListingScrollTrigger hasMore={limit<results.length} onLoadMore={()=>setLimit(x=>x+24)} /></div></div>}
      <section className="mt-9 border-t border-slate-200 pt-7">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="text-xl font-extrabold text-[#102B4D]">
        Recently viewed properties
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Continue exploring properties you visited earlier.
      </p>
    </div>

    {recentStays.length > 0 && (
      <button
        type="button"
        onClick={clearRecentStays}
        className="text-xs font-bold text-[#946F23] hover:underline"
      >
        Clear history
      </button>
    )}
  </div>

  {recentStays.length ? (
    <div className="mt-5 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {recentStays.slice(0, 8).map(({ stay, viewedAt }) => (
        <Link
          key={stay.id}
          href={detailHref(stay.id)}
          className="group min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
        >
          <div className="relative h-36 overflow-hidden bg-slate-100 sm:h-44">
            <Image
              src={stay.image}
              alt={stay.title}
              fill
              sizes="(max-width:640px) 50vw, (max-width:1280px) 33vw, 25vw"
              unoptimized={!stay.isDemo || stay.image.startsWith("https://")}
              className="object-cover transition duration-300 group-hover:scale-105"
            />
            <span className="absolute left-2 top-2 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold">
              {stay.isDemo ? "Sample stay" : "Approved stay"}
            </span>
          </div>

          <div className="p-3">
            <h3 className="line-clamp-2 min-h-10 text-sm font-extrabold">
              {stay.title}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="size-3.5" />
              <span className="truncate">
                {stay.area}, {stay.city}
              </span>
            </p>
            <p className="mt-3 text-sm font-extrabold">
              {formatPkr(stay.price)}
              <span className="ml-1 text-[10px] font-normal text-slate-500">
                / night
              </span>
            </p>
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            Last viewed: {
              new Date(viewedAt).toDateString() === new Date().toDateString()
                ? "Today"
                : new Date(viewedAt).toLocaleDateString()
            }
          </div>
        </Link>
      ))}
    </div>
  ) : (
    <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center">
      <p className="text-sm font-semibold">
        No recently viewed properties yet
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Open a listing to see it here when you return.
      </p>
    </div>
  )}
</section>
      <div className="mt-6 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-[#7A6128]"><ShieldCheck className="size-4 shrink-0"/>{staysFirebaseEnabled?"Only approved properties are shown. Availability is checked for your selected dates and times, and rechecked before reservation.":"Design preview: sample properties, prices and photos are fictional. No confirmed reservations, ratings or exact property locations."}</div>
    </div>
    {filterOpen&&<div className="fixed inset-0 z-[250] flex justify-end bg-slate-900/60" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setFilterOpen(false)}}><div role="dialog" aria-modal="true" aria-label="All Short Stay filters" className="h-[100dvh] w-full max-w-[420px] overflow-y-auto overscroll-contain bg-white p-4 shadow-xl sm:p-5"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold">All filters</h2><button type="button" aria-label="Close filters" onClick={()=>setFilterOpen(false)}><X className="size-5"/></button></div>{mapPreviewTile}{filterContent}<button type="button" onClick={()=>setFilterOpen(false)} className="mt-5 w-full rounded-xl bg-[#102B4D] py-3 text-sm font-bold text-white">Show {results.length} properties</button></div></div>}
  </main>
}
