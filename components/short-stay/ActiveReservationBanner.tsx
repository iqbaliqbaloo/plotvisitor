'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {onAuthStateChanged} from 'firebase/auth'
import {firebaseAuth} from '@/lib/firebase/client'
import {getMyReservations,type Reservation} from '@/lib/firebase/reservations'

// Only the guest can recover their unpaid holds.
export default function ActiveReservationBanner({stayId}:{stayId?:string}){
 const [bookings,setBookings]=useState<Reservation[]>([])
 useEffect(()=>{
  let alive=true,generation=0
  const load=async()=>{
   const current=++generation
   if(!firebaseAuth.currentUser){if(alive)setBookings([]);return}
   try{const b=await getMyReservations();if(alive&&current===generation)setBookings(b)}catch{if(alive&&current===generation)setBookings([])}
  }
  const stop=onAuthStateChanged(firebaseAuth,()=>{setBookings([]);void load()})
  const refresh=()=>void load()
  window.addEventListener('focus',refresh)
  window.addEventListener('pageshow',refresh)
  window.addEventListener('pv-stay-reservation-change',refresh)
  return()=>{alive=false;generation++;stop();window.removeEventListener('focus',refresh);window.removeEventListener('pageshow',refresh);window.removeEventListener('pv-stay-reservation-change',refresh)}
 },[])
 return <>{bookings.filter(b=>!stayId||b.stayId===stayId).map(b=><HoldBanner key={b.bookingId} booking={b}/>)}</>
}
function HoldBanner({booking}:{booking:Reservation}){
 if(booking.status!=="held"||booking.expiresAt<=booking.serverNow)return null
 return <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B58A2A]/40 bg-[#FFF8E8] p-3 text-[#102B4D]"><div><p className="text-sm font-bold">Your active unpaid reservation</p><p className="text-xs text-slate-600">{booking.title}</p></div><Link className="rounded-full bg-[#102B4D] px-4 py-2 text-xs font-bold text-white" href={'/stays/payment?bookingId='+encodeURIComponent(booking.bookingId)}>Continue to Payment</Link></div>
}
