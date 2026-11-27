"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import {
  ArrowLeft, ArrowRight, Search, MapPin, Home,
  Building2, KeyRound, Trees, X, CheckCircle2,
} from "lucide-react"
import {
  watchApprovedProperties,
  type FirebaseProperty,
} from "@/lib/firebase/properties"

type Mode = "cities" | "plots" | "overview"
type Filter = "all" | "buy" | "rent" | "commercial"
type Kind = "all" | "house" | "plot" | "apartment" | "commercial"

const visuals: Record<string, string> = {
  lahore: "linear-gradient(130deg,#102B4D,#536C84,#B58A2A)",
  karachi: "linear-gradient(130deg,#143B52,#417D8B,#B7A47D)",
  multan: "linear-gradient(130deg,#513A56,#98716B,#C9A16C)",
  islamabad: "linear-gradient(130deg,#173D4F,#4E826F,#A6B487)",
}

function matches(value: string, kind: Kind) {
  if (kind === "all") return true
  const patterns: Record<Exclude<Kind,"all">, RegExp> = {
    house: /house|home|villa/i,
    plot: /plot|land/i,
    apartment: /flat|apartment/i,
    commercial: /commercial|office|shop|plaza|warehouse/i,
  }
  return patterns[kind].test(value)
}

function propertyInfo(p: FirebaseProperty) {
  const data = p as FirebaseProperty & {
    purpose?: string
    listingPurpose?: string
    category?: string
  }
  return {
    type: [p.type, p.propertyType, data.category].filter(Boolean).join(" "),
    purpose: [data.purpose, p.listingType, data.listingPurpose].filter(Boolean).join(" "),
  }
}

export default function LiveMarketExplorer({ mode }: { mode: Mode }) {
  const [items, setItems] = useState<FirebaseProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [kind, setKind] = useState<Kind>(mode === "plots" ? "plot" : "all")

  useEffect(() => {
    return watchApprovedProperties(
      (properties) => {
        setItems(properties)
        setLoading(false)
        setError("")
      },
      () => {
        setLoading(false)
        setError("Unable to load approved properties.")
      },
    )
  }, [])

  const filtered = useMemo(() => items.filter((p) => {
    const info = propertyInfo(p)
    if (mode === "plots" && !matches(info.type,"plot")) return false
    if (!matches(info.type,kind)) return false
    if (filter === "commercial" && !matches(info.type,"commercial")) return false
    if (filter === "buy" && !/sale|sell|buy/i.test(info.purpose)) return false
    if (filter === "rent" && !/rent|lease/i.test(info.purpose)) return false
    return true
  }), [items, mode, kind, filter])

  const cities = useMemo(() => {
    const map = new Map<string,{name:string,count:number}>()
    for (const p of filtered) {
      const name = p.city?.trim()
      if (!name) continue
      const key = name.toLowerCase()
      const current = map.get(key) ?? {name,count:0}
      current.count++
      map.set(key,current)
    }
    return [...map.values()]
      .filter(c => c.name.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a,b) => b.count-a.count || a.name.localeCompare(b.name))
  }, [filtered,search])

  const destination = (city?:string) => {
    const q = new URLSearchParams()
    if(city) q.set("city",city)
    if(filter === "buy") q.set("purpose","sale")
    if(filter === "rent") q.set("purpose","rent")
    const category = mode === "plots" ? "plot" : filter === "commercial" ? "commercial" : kind !== "all" ? kind : ""
    if(category) q.set("propertyType",category)
    const params = q.toString()
    return "/portal/properties/search" + (params ? "?" + params : "")
  }

  const reset = () => {
    setSearch("")
    setFilter("all")
    setKind(mode === "plots" ? "plot" : "all")
  }

  const heading = mode === "cities" ? "Explore Properties by City"
    : mode === "plots" ? "Find Plots Across Pakistan"
    : "Explore the Property Market"

  const intentOptions = [
    {key:"all",title:"All",icon:Search},
    {key:"buy",title:"Buy",icon:Home},
    {key:"rent",title:"Rent",icon:KeyRound},
    {key:"commercial",title:"Commercial",icon:Building2},
  ] as const

  const categoryOptions = [
    {key:"all",title:"All Properties",icon:Search},
    {key:"house",title:"Houses",icon:Home},
    {key:"plot",title:"Plots",icon:Trees},
    {key:"apartment",title:"Apartments",icon:Building2},
    {key:"commercial",title:"Commercial",icon:Building2},
  ] as const

  return <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] pb-24 text-[#102B4D]">
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
      <PropertyToolHeader
    title={heading}
    description="Discover approved property listings across Pakistan."
/>
<section className="rounded-2xl bg-[#102B4D] p-4 text-white sm:p-6">
    <div className="relative max-w-2xl">
          <div className="relative mt-3 max-w-xl">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B58A2A]"/>
            <input type="search" value={search} onChange={e=>setSearch(e.target.value)}
              aria-label="Search cities" placeholder="Search city..."
              className="min-h-12 w-full rounded-xl border border-white/20 bg-white pl-11 pr-4 text-sm text-[#102B4D] outline-none focus:ring-2 focus:ring-[#B58A2A]"/>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {intentOptions.filter(o=>mode !== "plots" || o.key !== "commercial").map(({key,title,icon:Icon}) =>
              <button key={key} type="button" onClick={()=>{setFilter(key); if(mode !== "plots") setKind(key === "commercial" ? "commercial" : "all")}}
                aria-pressed={filter===key}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-all duration-200 ${
                  filter===key ? "border-[#E8C36B] bg-[#E8C36B] text-[#102B4D]"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                }`}>
                <Icon size={14}/>{title}
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#B58A2A]">EXPLORE LOCATIONS</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">Browse Cities</h2>
            <p className="mt-1 text-sm text-slate-600">Cities with currently approved Plot Visitor listings.</p>
          </div>
          <Link href={destination()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold hover:border-[#B58A2A]">
            View All Properties <ArrowRight size={16}/>
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {categoryOptions.filter(o=>mode==="plots" ? o.key==="plot" : filter==="commercial" ? o.key==="commercial" : true).map(({key,title,icon:Icon}) =>
            <button key={key} type="button" onClick={()=>setKind(key)} aria-pressed={kind===key}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors duration-200 ${
                kind===key ? "border-[#102B4D] bg-[#102B4D] text-white"
                : "border-slate-200 bg-white hover:border-[#B58A2A]"
              }`}>
              <Icon size={15}/>{title}
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <CheckCircle2 size={16} className="text-[#B58A2A]"/>
            {loading ? "Loading approved listings..."
              : error ? "Listings unavailable"
              : `${cities.reduce((sum, city)=>sum+city.count,0)} approved listings · ${cities.length} cities`}
          </p>
          {(search || filter!=="all" || kind!==(mode==="plots"?"plot":"all")) &&
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold hover:text-[#B58A2A]">
              <X size={14}/> Clear Filters
            </button>}
        </div>

        {loading && <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i=><div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200"/>)}
        </div>}

        {error && !loading && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700">{error}</p>}

        {!loading && !error && <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map(city=>
            <Link key={city.name} href={destination(city.name)}
              className="group overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#B58A2A] hover:shadow-lg">
              <div className="relative h-36 overflow-hidden sm:h-40"
                style={{background:visuals[city.name.toLowerCase()] ?? "linear-gradient(130deg,#102B4D,#527084,#B58A2A)"}}>
                <div className="absolute -bottom-6 left-7 h-24 w-14 bg-[#102B4D]/50"/>
                <div className="absolute -bottom-6 left-24 h-32 w-20 bg-[#102B4D]/50"/>
                <div className="absolute -bottom-6 right-16 h-28 w-16 bg-[#102B4D]/50"/>
                <div className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs text-white">
                  <MapPin size={12} className="mr-1 inline"/>Pakistan
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">{city.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {city.count} approved {city.count===1?"listing":"listings"}
                </p>
                <div className="mt-4 flex min-h-11 items-center justify-between rounded-xl bg-[#F4F7FA] px-3 text-sm font-semibold transition-colors group-hover:bg-[#102B4D] group-hover:text-white">
                  Browse Properties <ArrowRight size={16}/>
                </div>
              </div>
            </Link>
          )}
        </div>}

        {!loading && !error && cities.length===0 &&
          <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <h3 className="font-bold">No Matching Cities</h3>
            <p className="mt-2 text-sm text-slate-600">Try another city or category.</p>
            <button type="button" onClick={reset} className="mt-4 rounded-xl bg-[#102B4D] px-5 py-2.5 text-sm font-semibold text-white">
              Reset Filters
            </button>
          </div>}
      </section>

      <section className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="font-bold">Looking for a specific property?</h2>
          <p className="mt-1 text-sm text-slate-600">Explore more filters using advanced property search.</p>
        </div>
        <Link href="/portal/properties/search" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#102B4D] px-4 text-sm font-semibold text-white hover:bg-[#173D68]">
          Open Property Search <ArrowRight size={16}/>
        </Link>
      </section>
      <p className="mt-5 text-xs text-slate-500">
        Counts represent approved Plot Visitor listings, not the entire real estate market.
      </p>
    </div>
  </main>
}


