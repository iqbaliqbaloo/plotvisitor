import {getFunctions,httpsCallable} from 'firebase/functions'
import app from '@/lib/firebase/client'
import type {SmartStayPlan} from '@/lib/smart-stays-domain'
export type BookingSettings={minimumDurationMinutes:number;maximumDurationMinutes:number|null}
export type ReservationInput={stayId:string;checkIn:string;checkOut:string;checkInTime:string;checkOutTime:string;plan:SmartStayPlan;guests:number;message:string;categoryId?:string;quantity?:number}
export type BookingQuote=BookingSettings&{plan:SmartStayPlan;durationMinutes:number;ratePkr:number;rateUnits:number;subtotalPkr:number;cleaningFeePkr:number;extraGuestFeePkr:number;refundableDepositPkr:number}
export type Reservation={bookingId:string;stayId:string;title:string;area:string;city:string;checkIn:string;checkOut:string;checkInTime?:string;checkOutTime?:string;plan?:SmartStayPlan;durationMinutes?:number;guests:number;nights:number;subtotalPkr:number;cleaningFeePkr?:number;extraGuestFeePkr?:number;refundableDepositPkr?:number;status:string;expiresAt:number;serverNow:number;paymentStatus?:'paid'|'unpaid';paymentMethod?:'whatsapp';paidAmountPkr?:number}
const functions=getFunctions(app,'us-central1')
export const getBookingSettings=async()=>(await httpsCallable<Record<string,never>,BookingSettings>(functions,'getStayBookingSettings')({})).data
export const quoteStay=async(data:ReservationInput)=>(await httpsCallable<ReservationInput,BookingQuote>(functions,'quoteStayReservation')(data)).data
export const reserveStay=async(data:ReservationInput&{expectedSubtotalPkr:number})=>(await httpsCallable<typeof data,Reservation>(functions,'createStayReservation')(data)).data
export const getReservation=async(bookingId:string)=>(await httpsCallable<{bookingId:string},Reservation>(functions,'getStayReservation')({bookingId})).data
export const cancelReservation=async(bookingId:string)=>(await httpsCallable<{bookingId:string},Reservation>(functions,'cancelStayReservation')({bookingId})).data
export const unavailableStays=async()=>(await httpsCallable<Record<string,never>,{ids:string[]}>(functions,'listUnavailableStays')({})).data.ids
export const getMyReservation=async()=>(await httpsCallable<Record<string,never>,{reservation:Reservation|null}>(functions,'getMyStayReservation')({})).data.reservation

export type StayAvailabilitySearch=Pick<ReservationInput,'checkIn'|'checkOut'|'checkInTime'|'checkOutTime'|'plan'|'guests'>&{stayIds:string[];quantity:number}
export async function searchStayAvailability(data:StayAvailabilitySearch){
 const result=(await httpsCallable<StayAvailabilitySearch,{availableIds:string[]}>(functions,'searchStayAvailability')(data)).data
 if(!Array.isArray(result.availableIds))throw new Error('Invalid availability response.')
 return result.availableIds
}
export const getMyReservations=async()=>{const data=(await httpsCallable<Record<string,never>,{reservation:Reservation|null;reservations?:Reservation[]}>(functions,'getMyStayReservation')({})).data;return data.reservations??(data.reservation?[data.reservation]:[])}

export type BookingHistoryRow=Reservation&{actualDepartureAt?:number;startAt?:number;endAt?:number;quantity?:number;categoryId?:string|null}
export type StayBookingEvent={eventId:string;bookingId:string;stayId:string;type:string;at:number;readAt:number|null}
export type StayReviewRatings=Record<'cleanliness'|'accuracy'|'location'|'communication'|'checkIn'|'value',number>
export type StayReview={reviewId:string;stayId:string;ratings:StayReviewRatings;average:number;comment:string;createdAt:number;ownerResponse:string|null}
type Paged<T>={rows:T[];next:string|null}
export const listMyStayBookings=async(after?:string)=>(await httpsCallable<{after?:string},Paged<BookingHistoryRow>>(functions,'listMyStayBookings')(after?{after}:{})).data
export const listStayBookingEvents=async(after?:string)=>(await httpsCallable<{after?:string},Paged<StayBookingEvent>>(functions,'listStayBookingEvents')(after?{after}:{})).data
export const markStayBookingEventRead=async(eventId:string)=>(await httpsCallable<{eventId:string},{ok:boolean}>(functions,'markStayBookingEventRead')({eventId})).data
export const syncStayBookingEvents=async(bookingId:string)=>(await httpsCallable<{bookingId:string},{created:number}>(functions,'syncStayBookingEvents')({bookingId})).data
export const submitStayReview=async(data:{bookingId:string;ratings:StayReviewRatings;comment:string})=>(await httpsCallable<typeof data,StayReview>(functions,'submitStayReview')(data)).data
export const listStayReviews=async(stayId:string,after?:string)=>(await httpsCallable<{stayId:string;after?:string},Paged<StayReview>>(functions,'listStayReviews')(after?{stayId,after}:{stayId})).data
export const quoteStayExtension=async(bookingId:string,hours:number)=>(await httpsCallable<{bookingId:string;hours:number},{bookingId:string;hours:number;endAt:number;subtotalPkr:number;requiresOwnerApproval:boolean;quoteOnly:true}>(functions,'quoteStayExtension')({bookingId,hours})).data

export const respondStayReview=async(reviewId:string,comment:string)=>(await httpsCallable<{reviewId:string;comment:string},StayReview>(functions,"respondStayReview")({reviewId,comment})).data
export const getStayReviewSummary=async(stayId:string)=>(await httpsCallable<{stayId:string},{count:number;average:number|null}>(functions,"getStayReviewSummary")({stayId})).data
