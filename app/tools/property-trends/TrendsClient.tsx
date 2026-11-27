"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import { ArrowUpRight, BarChart3, Building2, MapPin, TrendingUp } from "lucide-react"
import { watchApprovedProperties, type FirebaseProperty } from "@/lib/firebase/properties"

type View = "dashboard" | "city" | "compare"
type Listing = { id: string; city: string; area: string; type: string; purpose: string; price: number | null; created: number | null }
const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase("en")
const pretty = (s: string) => s.trim().replace(/\s+/g," ").replace(/\b\w/g, c => c.toUpperCase())
const slug = (s: string) => encodeURIComponent(norm(s).replace(/\s+/g, "-"))
const money = (n: number | null) => n === null ? "Not available" : `PKR ${n >= 10000000 ? (n / 10000000).toFixed(2) + " Cr" : n >= 100000 ? (n / 100000).toFixed(2) + " Lac" : n.toLocaleString("en-PK")}`
const median = (values: number[]): number | null => {
  if (!values.length) return null
  const a = [...values].sort((x,y)=>x-y)
  const mid = Math.floor(a.length/2)
  return a.length % 2 ? a[mid] : (a[mid-1]+a[mid])/2
}
const timeValue = (v: unknown): number | null => {
  if (v && typeof v === "object" && "toMillis" in v && typeof v.toMillis === "function") return v.toMillis()
  if (typeof v === "string") { const n=Date.parse(v); return Number.isFinite(n)?n:null }
  return null
}
const toListing = (p: FirebaseProperty): Listing => {
  const direct = typeof p.price === "number" && p.price > 0 && Number.isFinite(p.price) ? p.price : null
  const lacs = typeof p.priceLacs === "number" && p.priceLacs > 0 && Number.isFinite(p.priceLacs) ? p.priceLacs*100000 : null
  return { id:p.id, city:(p.city||"").trim(), area:(p.location||p.area||p.address||"").trim(),
    type:(p.propertyType||p.type||"").trim(), purpose:(p.purpose||p.listingType||"").trim(),
    price:direct ?? lacs, created:timeValue(p.createdAt) }
}
const fill = "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#D5A52A] bg-[#102B4D] px-4 py-2.5 font-semibold text-white transition-colors duration-300 hover:text-[#102B4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
const outline = "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#D5A52A] bg-white px-4 py-2.5 font-semibold text-[#102B4D] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
function HoverLink({href,label,dark=false}:{href:string;label:string;dark?:boolean}) {return <Link className={dark?fill:outline} href={href}><span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-[#D5A52A] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"/><span className="relative z-10">{label}</span><ArrowUpRight className="relative z-10" size={16}/></Link>}
const selectClass = "min-h-12 w-full rounded-xl border border-[#DFE5EF] bg-white px-3 py-2.5 text-[#102B4D] outline-none focus:border-[#D5A52A]"

export default function TrendsClient({view,initialCity=""}:{view:View;initialCity?:string}) {
  const [properties,setProperties] = useState<Listing[]>([])
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState("")
  const [asOf,setAsOf] = useState<number | null>(null)
  const [city,setCity] = useState(initialCity)
  const [purpose,setPurpose] = useState("Buy")
  const [type,setType] = useState("All")
  const [areaA,setAreaA] = useState("")
  const [areaB,setAreaB] = useState("")
  useEffect(() => {
    const stop = watchApprovedProperties(items => {setProperties(items.filter(p=>norm(p.approvalStatus)==="approved").map(toListing));setAsOf(Date.now());setLoading(false);setError("")}, e => {setError(e.message||"Unable to load properties");setLoading(false)})
    return () => stop()
  },[])
  const cities = useMemo(()=> [...new Set(properties.map(p=>p.city).filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[properties])
  const types = useMemo(()=> [...new Set(properties.map(p=>p.type).filter(Boolean))].sort((a,b)=>a.localeCompare(b)),[properties])
  const filtered = useMemo(()=>properties.filter(p => (!city || norm(p.city)===norm(city)) && (purpose==="All" || (purpose==="Commercial" ? /commercial|shop|office|warehouse/i.test(p.type) : purpose==="Buy" ? /sale|sell|buy/i.test(p.purpose) : /rent/i.test(p.purpose))) && (type==="All" || norm(p.type)===norm(type))),[properties,city,purpose,type])
  const priced = useMemo(()=>purpose === "Buy" || purpose === "Rent" ? filtered.flatMap(p=>p.price===null?[]:[p.price]) : [],[filtered,purpose])
  const cityRows = useMemo(()=>{
    const m = new Map<string,{city:string;list:Listing[]}>()
    for (const p of filtered) {if(!p.city) continue; const k=norm(p.city);if(!m.has(k))m.set(k,{city:p.city,list:[]});m.get(k)!.list.push(p)}
    return [...m.values()].sort((a,b)=>b.list.length-a.list.length || a.city.localeCompare(b.city))
  },[filtered])
  const areaRows = useMemo(()=>{
    const m = new Map<string,{city:string;area:string;list:Listing[]}>()
    for (const p of filtered) {if(!p.area)continue;const k=`${norm(p.city)}::${norm(p.area)}`;if(!m.has(k))m.set(k,{city:p.city,area:p.area,list:[]});m.get(k)!.list.push(p)}
    return [...m.values()].sort((a,b)=>b.list.length-a.list.length || a.area.localeCompare(b.area))
  },[filtered])
  const months = useMemo(()=>{
    const now = new Date();const monthStarts = Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1))
    return monthStarts.map((date,i)=>({label:date.toLocaleString("en",{month:"short"}), count:filtered.filter(p=>p.created!==null && p.created>=date.getTime() && p.created<(monthStarts[i+1]?.getTime()??new Date(now.getFullYear(),now.getMonth()+1,1).getTime())).length}))
  },[filtered])
  const compare = (area:string) => {const list=areaRows.find(r=>`${r.city}::${r.area}`===area)?.list ?? [];return {count:list.length, med:purpose === "Buy" || purpose === "Rent" ? median(list.flatMap(p=>p.price===null?[]:[p.price])) : null}}
  const optionAreas = areaRows.map(r=>({value:`${r.city}::${r.area}`, label:city? r.area : `${r.area}, ${r.city}`}))
  const first = optionAreas.some(o=>o.value===areaA) ? areaA : optionAreas[0]?.value || ""
  const second = areaB !== first && optionAreas.some(o=>o.value===areaB) ? areaB : optionAreas.find(x=>x.value!==first)?.value || ""
  const activeA = compare(first), activeB=compare(second)
  const heading = view==="compare" ? "Compare Property Areas" : view==="city" ? `${pretty(initialCity)} Property Trends` : "Property Trends in Pakistan"
  const maxMonth = Math.max(1,...months.map(m=>m.count))
  const labeled = (n:number)=>n.toLocaleString("en-PK")

  return <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] pb-16 text-[#102B4D]">
    <div className="bg-[#102B4D] px-4 py-12 text-white sm:px-6 lg:py-16">
      <div className="mx-auto max-w-7xl">
        <PropertyToolHeader
    title={heading}
    description="Explore approved listing activity, asking prices and area comparisons."
/><nav aria-label="Property trends pages" className="mt-6 flex flex-wrap gap-2 text-sm">
          <HoverLink href="/tools/property-trends" label="Overview"/>
          <HoverLink href="/tools/property-trends/compare" label="Compare areas"/>
        </nav>
      </div>
    </div>
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-10">
      <section aria-label="Trend filters" className="grid gap-3 rounded-2xl border border-[#DFE5EF] bg-white p-4 shadow-sm sm:grid-cols-3">
        <label className="block text-sm font-semibold">City<select className={`mt-1 ${selectClass}`} value={city} onChange={e=>{setCity(e.target.value);setAreaA("");setAreaB("")}}><option value="">All Pakistan</option>{(initialCity&&!cities.some(c=>norm(c)===norm(initialCity))?[initialCity,...cities]:cities).map(c=><option key={c} value={c}>{c}</option>)}</select></label>
        <label className="block text-sm font-semibold">Purpose<select className={`mt-1 ${selectClass}`} value={purpose} onChange={e=>setPurpose(e.target.value)}>{["All","Buy","Rent","Commercial"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="block text-sm font-semibold">Property type<select className={`mt-1 ${selectClass}`} value={type} onChange={e=>setType(e.target.value)}><option>All</option>{types.map(t=><option key={t}>{t}</option>)}</select></label>
      </section>
      {loading ? <div role="status" className="rounded-2xl bg-white p-8">Loading live approved property data…</div> : error ? <div role="alert" className="rounded-2xl border border-red-200 bg-white p-8 text-red-700">Unable to load listings: {error}. Please refresh or check your connection.</div> : <>
        <section aria-label="Overview statistics" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[{name:"Approved listings",value:labeled(filtered.length),icon:Building2},{name:"Areas represented",value:labeled(areaRows.length),icon:MapPin},{name:"Median asking price",value:money(median(priced)),icon:BarChart3},{name:"Listings added, last 30 days",value:labeled(filtered.filter(p=>p.created!==null&&asOf !== null && p.created>=asOf-30*86400000).length),icon:TrendingUp}].map(k=><div key={k.name} className="rounded-2xl border border-[#DFE5EF] bg-white p-5 shadow-sm"><k.icon className="mb-4 text-[#C79421]" size={25}/><p className="text-xs font-semibold text-slate-500">{k.name}</p><p className="mt-2 text-xl font-extrabold sm:text-2xl">{k.value}</p></div>)}
        </section>
        {filtered.length===0 && <p role="status" className="rounded-2xl bg-white p-6">No approved listings match these filters. Try another city, purpose or type.</p>}
        {view==="compare" ? <section className="rounded-2xl border border-[#DFE5EF] bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Area comparison</h2><p className="mt-1 text-sm text-slate-500">Compare active listings and median advertised prices, not transaction prices.</p><div className="mt-5 grid gap-4 md:grid-cols-2">{[[first,setAreaA,activeA,"Area A"],[second,setAreaB,activeB,"Area B"]] .map(([selected,setter,stats,label])=><div key={String(label)} className="rounded-xl border border-[#DFE5EF] p-4"><label className="text-sm font-semibold">{String(label)}<select className={`mt-2 ${selectClass}`} value={selected as string} onChange={e=>(setter as (s:string)=>void)(e.target.value)}>{optionAreas.length===0?<option value="">No areas available</option>:optionAreas.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label><p className="mt-5 text-sm text-slate-500">Approved listings</p><p className="text-2xl font-bold">{(stats as {count:number}).count}</p><p className="mt-3 text-sm text-slate-500">Median asking price</p><p className="text-xl font-bold">{money((stats as {med:number|null}).med)}</p></div>)}</div></section> : <>
          <section className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
            <div className="rounded-2xl border border-[#DFE5EF] bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Approved listings added by month</h2><p className="mt-1 text-sm text-slate-500">Recorded creation dates, last six calendar months. Unknown dates are excluded.</p><div className="mt-6 flex h-52 items-end gap-3 border-b border-slate-200 pb-2">{months.map((m,i)=><div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span className="text-xs font-bold">{m.count}</span><div title={`${m.label}: ${m.count} listings`} className="w-full max-w-16 rounded-t-lg bg-[#D5A52A]" style={{height:`${Math.max(m.count?4:0,(m.count/maxMonth)*80)}%`}}/><span className="text-xs text-slate-500">{m.label}</span></div>)}</div></div>
            <div className="rounded-2xl border border-[#DFE5EF] bg-white p-5 shadow-sm"><h2 className="text-xl font-bold">Top represented cities</h2><p className="mt-1 text-sm text-slate-500">Ranked by approved listing count—not search demand.</p><div className="mt-4 space-y-3">{cityRows.slice(0,6).map((r,i)=><div key={r.city}><div className="flex items-center justify-between gap-3 text-sm"><Link className="font-semibold hover:underline" href={`/tools/property-trends/${slug(r.city)}`}>{i+1}. {r.city}</Link><span>{r.list.length}</span></div><div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-[#D5A52A]" style={{width:`${r.list.length/(cityRows[0]?.list.length||1)*100}%`}}/></div></div>)}{cityRows.length===0&&<p className="text-sm text-slate-500">No cities found for this selection.</p>}</div></div>
          </section>
          <section className="rounded-2xl border border-[#DFE5EF] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Areas with the most listings</h2><HoverLink href="/tools/property-trends/compare" label="Compare areas" dark/></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="p-3">Area</th><th className="p-3">City</th><th className="p-3">Approved listings</th><th className="p-3">Median asking price</th></tr></thead><tbody>{areaRows.slice(0,12).map(r=><tr key={`${r.city}-${r.area}`} className="border-t border-slate-100"><td className="p-3 font-semibold">{r.area}</td><td className="p-3">{r.city}</td><td className="p-3">{r.list.length}</td><td className="p-3">{money(purpose === "Buy" || purpose === "Rent" ? median(r.list.flatMap(p=>p.price===null?[]:[p.price])) : null)}</td></tr>)}</tbody></table>{areaRows.length===0&&<p className="p-4 text-sm text-slate-500">No areas available for this filter.</p>}</div></section>
        </>}
        
      </>}
    </div>
  </main>
}
