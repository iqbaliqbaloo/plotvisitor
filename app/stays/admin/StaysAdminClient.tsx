"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { onAuthStateChanged, type User } from "firebase/auth"
import { CheckCircle2, Clock3, Loader2, ShieldCheck, XCircle } from "lucide-react"
import { firebaseAuth } from "@/lib/firebase/client"
import { checkStayReviewer, reviewStayListing, watchPendingStays, watchReviewedStays } from "@/lib/firebase/stays"
import { staysFirebaseEnabled, type StayListing } from "@/lib/stays-domain"
import SmartStayAdminDetails from "./SmartStayAdminDetails" // PV_SMART_STAY_ADMIN_DETAILS_V1
import { formatPkr } from "@/lib/stays-demo"

type ReviewTab = "pending" | "history"

export default function StaysAdminClient() {
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [ready, setReady] = useState(false)
  const [pending, setPending] = useState<StayListing[]>([])
  const [history, setHistory] = useState<StayListing[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [tab, setTab] = useState<ReviewTab>("pending")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState("")

  useEffect(() => {
    let currentVersion = 0
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (current) => {
      const version = ++currentVersion
      setReady(false)
      setUser(current)
      setIsAdmin(false)
      if (current && staysFirebaseEnabled) {
        try {
          const allowed = await checkStayReviewer(current)
          if (version === currentVersion) setIsAdmin(allowed)
        } catch (err) {
          if (version === currentVersion) setError(err instanceof Error ? err.message : "Could not verify administrator access.")
        }
      }
      if (version === currentVersion) setReady(true)
    })
    return () => { ++currentVersion; unsubscribe() }
  }, [])

  useEffect(() => {
    if (!user || !isAdmin || !staysFirebaseEnabled) return
    const stopPending = watchPendingStays(setPending, setError)
    const stopHistory = watchReviewedStays(setHistory, setError)
    return () => { stopPending(); stopHistory() }
  }, [user, isAdmin])

  async function review(stay: StayListing, status: "approved" | "rejected") {
    const note = status === "approved" ? "" : (notes[stay.id] || "").trim()
    if (status === "rejected" && note.length < 10) {
      setError("To reject this listing, provide a reason of at least 10 characters.")
      return
    }
    if (!window.confirm(`${status === "approved" ? "APPROVE & publish" : "REJECT"} “${stay.title}”? Confirm you have reviewed the property, host authority, photos and applicable requirements.`)) return
    setBusy(stay.id)
    setError("")
    try {
      await reviewStayListing(stay.id, status, note)
      // The Firestore listener updates both queues as soon as the write succeeds.
      setNotes(old => { const next = { ...old }; delete next[stay.id]; return next })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the review.")
    } finally {
      setBusy("")
    }
  }

  const canReview = staysFirebaseEnabled && ready && !!user && isAdmin
  return (
    <main className="min-h-screen bg-[#F7F8FA] px-4 py-9 text-[#202B3D] sm:py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl bg-[#202B3D] p-3 text-[#C5A34A]"><ShieldCheck className="size-7" /></span>
            <div><p className="text-xs font-bold uppercase tracking-widest text-[#987626]">PLOT VISITOR · Admin</p><h1 className="mt-1 text-3xl font-extrabold">Stays approvals</h1><p className="mt-1 text-sm text-slate-600">Real-time manual review of hosts, entire homes and single rooms.</p></div>
          </div>
          <Link href="/stays" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold">View Stays catalog</Link>
        </div>
        {!staysFirebaseEnabled ? <p role="status" className="rounded-xl bg-amber-50 p-5 text-sm">This queue needs <code>NEXT_PUBLIC_STAYS_DATA_MODE=firebase</code> and your test Firebase project&apos;s deployed rules.</p>
          : !ready ? <p className="rounded-xl bg-white p-5">Checking admin permissions…</p>
          : !canReview ? <div role="alert" className="rounded-xl border border-red-100 bg-white p-6 text-sm"><h2 className="font-bold text-red-800">Admin access required</h2><p className="mt-2 text-slate-600">Sign in using an existing active PLOT VISITOR administrator account, or an account assigned a server-issued <code>staysAdmin</code> Firebase claim. Customer accounts cannot approve their own listings.</p><Link href="/auth" className="mt-3 inline-block font-bold underline">Sign in</Link></div>
          : <>
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              <Summary label="Awaiting your review" count={pending.length} icon={<Clock3 className="size-5 text-amber-700" />} />
              <Summary label="Approved in recent view" count={history.filter(x => x.approvalStatus === "approved").length} icon={<CheckCircle2 className="size-5 text-emerald-700" />} />
              <Summary label="Rejected in recent view" count={history.filter(x => x.approvalStatus === "rejected").length} icon={<XCircle className="size-5 text-red-700" />} />
            </div>
            <p className="mb-5 rounded-xl border border-amber-200 bg-[#FFF9EA] p-4 text-sm text-[#7E642B]">Publishing is a manual decision. Check the host&apos;s authority to rent, real room/property photos, accurate amenities, and building/society and local accommodation requirements. Approval is not a legal-title certification.</p>
            <div className="mb-5 flex gap-2">
              <button type="button" onClick={() => setTab("pending")} aria-pressed={tab === "pending"} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${tab === "pending" ? "bg-[#202B3D] text-white" : "border border-slate-200 bg-white"}`}>Pending ({pending.length})</button>
              <button type="button" onClick={() => setTab("history")} aria-pressed={tab === "history"} className={`rounded-xl px-5 py-2.5 text-sm font-bold ${tab === "history" ? "bg-[#202B3D] text-white" : "border border-slate-200 bg-white"}`}>Reviewed history</button>
            </div>
            <div aria-live="polite" className="space-y-5">
              {(tab === "pending" ? pending : history).length === 0 ? <p className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">{tab === "pending" ? "Nothing awaiting approval. New host submissions appear automatically here." : "No approved or rejected stays found yet."}</p>
              : (tab === "pending" ? pending : history).map(stay => (
                <article key={stay.id} className="overflow-hidden rounded-2xl border border-[#E9EBEF] bg-white shadow-sm sm:flex">
                  <div className="relative h-52 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-64">
                    {stay.imageUrls[0] && <Image src={stay.imageUrls[0]} alt={`Photo submitted for ${stay.title}`} fill sizes="(max-width:640px) 100vw, 256px" unoptimized className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1 p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3"><h2 className="text-lg font-bold">{stay.title}</h2><span className={`rounded-full px-3 py-1 text-xs font-bold ${stay.approvalStatus === "approved" ? "bg-green-50 text-green-700" : stay.approvalStatus === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"}`}>{stay.approvalStatus}</span></div>
                    <p className="mt-2 text-sm text-slate-600">{stay.category} · {stay.area}, {stay.city} · Up to {stay.maxGuests} guests · {stay.bedrooms} bedroom(s)</p>
                    {stay.bathroomAccess && stay.bathroomAccess !== "Not applicable" && <p className="mt-1 text-sm text-slate-600">{stay.bathroomAccess} bathroom</p>}
                    <p className="mt-2 font-bold">{formatPkr(stay.nightlyRatePkr)} / night <span className="text-xs font-normal text-slate-500">(asking rate)</span></p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{stay.description}</p>
                    {stay.smartStay && <SmartStayAdminDetails details={stay.smartStay} />}
                    <p className="mt-3 break-all text-xs text-slate-500">Host UID: {stay.ownerId} · {stay.imageUrls.length} photo(s) · ID: {stay.id}</p>
                    {tab === "pending" ? <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                      <label className="block text-sm font-semibold">Rejection reason {" "}<span className="font-normal text-slate-500">(required for rejection; visible to the host, not published)</span><textarea value={notes[stay.id] || ""} maxLength={500} rows={2} onChange={event => setNotes(old => ({ ...old, [stay.id]: event.target.value }))} placeholder="e.g. Please provide clear photos of the room and bathroom." className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#C5A34A]" /></label>
                      <div className="flex flex-wrap gap-3">
                        <button type="button" disabled={busy === stay.id} onClick={() => review(stay, "approved")} className="inline-flex items-center gap-2 rounded-xl bg-[#202B3D] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{busy === stay.id ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />} Approve & publish</button>
                        <button type="button" disabled={busy === stay.id} onClick={() => review(stay, "rejected")} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50"><XCircle className="size-4" /> Reject listing</button>
                      </div>
                    </div> : <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600"><p>Reviewed by {stay.reviewedBy || "admin (legacy record)"}</p>{stay.reviewNote && <p className="mt-1 whitespace-pre-wrap">Review note: {stay.reviewNote}</p>}</div>}
                  </div>
                </article>
              ))}
            </div>
          </>}
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
      </div>
    </main>
  )
}

function Summary({ label, count, icon }: { label: string; count: number; icon: ReactNode }) {
  return <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div><div className="text-3xl font-extrabold">{count}</div><p className="mt-1 text-xs text-slate-500">{label}</p></div>{icon}</div>
}
