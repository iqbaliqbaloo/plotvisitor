"use client"

import Link from "next/link"
import OwnerAvailability from "./OwnerAvailability"
import { useEffect, useState } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { CalendarClock, HousePlus, MapPin, Plus, ShieldCheck } from "lucide-react"
import { firebaseAuth } from "@/lib/firebase/client"
import { changeStayRequestStatus, watchMyStays, watchStayRequests } from "@/lib/firebase/stays"
import { staysFirebaseEnabled, type StayListing, type StayRequest } from "@/lib/stays-domain"
import { formatPkr } from "@/lib/stays-demo"

export default function HostDashboardClient() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [items, setItems] = useState<StayListing[]>([])
  const [requests, setRequests] = useState<StayRequest[]>([])
  const [error, setError] = useState("")
  const [busyId, setBusyId] = useState("")
  useEffect(() => onAuthStateChanged(firebaseAuth, (current) => { setUser(current); setReady(true) }), [])
  useEffect(() => { if (!user || !staysFirebaseEnabled) return
    const stopA = watchMyStays(user.uid, setItems, setError)
    const stopB = watchStayRequests("ownerId", user.uid, setRequests, setError)
    return () => { stopA(); stopB() }
  }, [user])
  async function decline(id: string) { if (!window.confirm("Decline this booking request?")) return; setBusyId(id); setError(""); try { await changeStayRequestStatus(id, "declined") } catch (e) { setError(e instanceof Error ? e.message : "Could not decline the request.") } finally { setBusyId("") } }
  return <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#202B3D]"><div className="mx-auto max-w-5xl">
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#A48235]">PLOT VISITOR Stays</p><h1 className="mt-2 text-3xl font-extrabold">Host dashboard</h1><p className="mt-2 text-sm text-slate-600">Manage accommodation submissions and incoming date requests.</p></div><div className="flex flex-wrap gap-2"><Link href="/stays/host/new?type=room" className="flex items-center gap-2 rounded-xl border border-[#C5A34A] bg-white px-5 py-3 text-sm font-bold text-[#7D6224]"><Plus className="size-4" /> List a single room</Link><Link href="/stays/host/new" className="flex items-center gap-2 rounded-xl bg-[#202B3D] px-5 py-3 text-sm font-bold text-white"><Plus className="size-4" /> List a stay</Link></div></div>
    {!staysFirebaseEnabled ? <div className="rounded-xl bg-amber-50 p-5 text-sm">Enable Firebase Stays mode for the working host dashboard. Demo mode does not create real listings.</div> : !ready ? <p>Checking your account…</p> : !user ? <p className="rounded-xl bg-white p-5">Please <Link className="font-bold underline" href="/auth">sign in</Link> to manage your Stays listings.</p> : <>
      <div className="mb-8 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-white p-5 shadow-sm"><HousePlus className="mb-3 size-6 text-[#C5A34A]" /><div className="text-2xl font-extrabold">{items.length}</div><p className="text-sm text-slate-500">Your submissions</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><ShieldCheck className="mb-3 size-6 text-[#C5A34A]" /><div className="text-2xl font-extrabold">{items.filter(x=>x.approvalStatus==="approved").length}</div><p className="text-sm text-slate-500">Approved stays</p></div><div className="rounded-2xl bg-white p-5 shadow-sm"><CalendarClock className="mb-3 size-6 text-[#C5A34A]" /><div className="text-2xl font-extrabold">{requests.filter(x=>x.status==="pending").length}</div><p className="text-sm text-slate-500">Open requests</p></div></div>
      <h2 className="mb-3 text-xl font-bold">Your stays</h2><div className="mb-9 grid gap-3 md:grid-cols-2">{items.length ? items.map(stay=><article key={stay.id} className="rounded-2xl border border-[#E9EBEF] bg-white p-5"><div className="flex items-start justify-between gap-2"><h3 className="font-extrabold">{stay.title}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${stay.approvalStatus==="approved"?"bg-green-50 text-green-800":stay.approvalStatus==="rejected"?"bg-red-50 text-red-800":"bg-amber-50 text-amber-800"}`}>{stay.approvalStatus}</span></div><p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin className="size-4" /> {stay.area}, Lahore · {stay.category}</p>{stay.bathroomAccess && stay.bathroomAccess!=="Not applicable" && <p className="mt-1 text-xs text-slate-500">{stay.bathroomAccess} bathroom</p>}<p className="mt-3 font-semibold">{formatPkr(stay.nightlyRatePkr)} <span className="text-sm font-normal text-slate-500">/ night (asking rate)</span></p><p className="mt-3 text-xs text-slate-500">{stay.approvalStatus==="approved"?"Published in the live Stays catalog (requests only).":stay.approvalStatus==="pending"?"Awaiting manual administrator approval.":"Not published. Review the admin's note below."}</p>{stay.reviewNote && <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600"><span className="font-bold">Administrator feedback:</span> {stay.reviewNote}</div>}</article>) : <p className="rounded-2xl bg-white p-5 text-sm text-slate-500">No properties submitted yet. Start by listing your first furnished accommodation.</p>}</div>
      <OwnerAvailability key={user.uid} stays={items.map(x=>({id:x.id,title:x.title}))} />
      <h2 className="mb-3 text-xl font-bold">Guest requests</h2><p className="mb-4 text-sm text-slate-500">Requests are not confirmed reservations. Plot Visitor handles WhatsApp-assisted payment verification; hosts must not collect booking payments directly.</p><div className="space-y-3">{requests.length ? requests.map(req=><article key={req.id} className="rounded-2xl border border-[#E9EBEF] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-bold">{req.stayTitle}</h3><p className="mt-1 text-sm text-slate-600">{req.checkIn} → {req.checkOut} · {req.guestCount} guest(s)</p></div><span className="rounded-full bg-[#FFF4DB] px-3 py-1 text-xs font-bold text-[#846322]">{req.status}</span></div>{req.message && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{req.message}</p>}{req.status==="pending" && <button type="button" onClick={()=>decline(req.id)} disabled={busyId===req.id} className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-xs font-bold text-red-700">Decline request</button>}</article>) : <p className="rounded-2xl bg-white p-5 text-sm text-slate-500">No guest requests yet.</p>}</div>
    </>}{error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    <div className="mt-8 flex gap-4 text-sm"><Link href="/stays" className="font-semibold text-[#937228] underline">Explore stays</Link><Link href="/stays/requests" className="font-semibold text-[#937228] underline">My guest requests</Link></div>
  </div></main>
}
