"use client"

import Link from "next/link"
import BookingHistoryPanel from "./BookingHistoryPanel"
import { useEffect, useState } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { CalendarClock, ChevronLeft } from "lucide-react"
import { firebaseAuth } from "@/lib/firebase/client"
import { changeStayRequestStatus, watchStayRequests } from "@/lib/firebase/stays"
import { staysFirebaseEnabled, type StayRequest } from "@/lib/stays-domain"

export default function GuestRequestsClient() {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [requests, setRequests] = useState<StayRequest[]>([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState("")
  useEffect(() => onAuthStateChanged(firebaseAuth, (current) => { setUser(current); setReady(true) }), [])
  useEffect(() => { if (!user || !staysFirebaseEnabled) return; return watchStayRequests("guestId", user.uid, setRequests, setError) }, [user])
  async function cancel(id: string) { if (!window.confirm("Cancel this request?")) return; setBusy(id); setError(""); try { await changeStayRequestStatus(id, "cancelled") } catch (e) { setError(e instanceof Error ? e.message : "Unable to cancel.") } finally { setBusy("") } }
  return <main className="min-h-screen bg-[#F8F9FB] px-4 py-10 text-[#202B3D]"><div className="mx-auto max-w-3xl"><Link href="/stays" className="mb-5 inline-flex items-center gap-1 text-sm font-semibold text-[#9C792B]"><ChevronLeft className="size-4" /> Stays</Link>{ready && user && staysFirebaseEnabled && <BookingHistoryPanel key={user.uid} />}<h1 className="mb-2 text-3xl font-extrabold">My stay requests</h1><p className="mb-7 text-sm text-slate-600">Requests are inquiries only. No accommodation is reserved, and no payment has been taken.</p>
  {!staysFirebaseEnabled ? <p className="rounded-xl bg-amber-50 p-5 text-sm">Stay requests require Firebase Stays mode.</p> : !ready ? <p>Checking your account…</p> : !user ? <p className="rounded-xl bg-white p-5 text-sm">Please <Link href="/auth" className="font-bold underline">sign in</Link> to view your requests.</p> : requests.length===0 ? <div className="rounded-2xl bg-white p-10 text-center"><CalendarClock className="mx-auto size-9 text-[#C5A34A]" /><h2 className="mt-3 font-bold">No requests yet</h2><Link className="mt-3 inline-block text-sm font-semibold text-[#937228] underline" href="/stays">Explore stays</Link></div> : <div className="space-y-3">{requests.map(item=><article key={item.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{item.stayTitle}</h2><span className="rounded-full bg-[#FFF4DA] px-3 py-1 text-xs font-bold text-[#866625]">{item.status}</span></div><p className="mt-2 text-sm text-slate-600">{item.checkIn} – {item.checkOut} · {item.guestCount} guest(s)</p>{item.message && <p className="mt-3 text-sm text-slate-500">Your note: {item.message}</p>}{item.status==="pending" && <button disabled={busy===item.id} type="button" className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700" onClick={()=>cancel(item.id)}>Cancel request</button>}</article>)}</div>}{error && <p role="alert" className="mt-5 text-sm text-red-700">{error}</p>}
  </div></main>
}
