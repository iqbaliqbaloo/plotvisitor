"use client"

import { addDoc, collection, doc, getDoc, limit, onSnapshot, query, serverTimestamp, updateDoc, where, type Unsubscribe } from "firebase/firestore"
import { getDownloadURL, ref, uploadBytes } from "firebase/storage"
import { firebaseAuth, firebaseDb, firebaseStorage } from "@/lib/firebase/client"
import { validateStayDates, validateStayDraft, type StayListing, type StayListingDraft, type StayRequest } from "@/lib/stays-domain"

const listings = collection(firebaseDb, "stayListings")
const requests = collection(firebaseDb, "stayRequests")

function uidOrThrow(): string {
  const uid = firebaseAuth.currentUser?.uid
  if (!uid) throw new Error("Please sign in to continue.")
  return uid
}

function convertListing(id: string, data: Record<string, unknown>): StayListing {
  return { ...data, id } as StayListing
}
function convertRequest(id: string, data: Record<string, unknown>): StayRequest {
  return { ...data, id } as StayRequest
}

/** Real catalog: approved listings only; never mix sample listings into the result set. */
export function watchApprovedStays(onData: (items: StayListing[]) => void, onError: (message: string) => void): Unsubscribe {
  return onSnapshot(query(listings, where("approvalStatus", "==", "approved")),
    (snapshot) => onData(snapshot.docs.map((item) => convertListing(item.id, item.data()))),
    (err) => onError(err.message))
}

export function watchMyStays(userId: string, onData: (items: StayListing[]) => void, onError: (message: string) => void): Unsubscribe {
  return onSnapshot(query(listings, where("ownerId", "==", userId)),
    (snapshot) => onData(snapshot.docs.map((item) => convertListing(item.id, item.data()))),
    (err) => onError(err.message))
}

/** Review history is a bounded live stream (last 50 matching docs as returned by Firestore). */
export function watchReviewedStays(onData: (items: StayListing[]) => void, onError: (message: string) => void): Unsubscribe {
  return onSnapshot(query(listings, where("approvalStatus", "in", ["approved", "rejected"]), limit(50)),
    (snapshot) => onData(snapshot.docs.map(item => convertListing(item.id, item.data())).sort((a,b) => {
      const millis = (value: unknown) => value && typeof (value as {toMillis?: () => number}).toMillis === "function" ? (value as {toMillis: () => number}).toMillis() : 0
      return millis(b.reviewedAt) - millis(a.reviewedAt)
    })),
    (err) => onError(err.message))
}

/** Check admin access against both dedicated claim and EXISTING adminRoles system. */
export async function checkStayReviewer(user: import("firebase/auth").User): Promise<boolean> {
  const token = await user.getIdTokenResult()
  if (token.claims.staysAdmin === true) return true
  const userSnap = await getDoc(doc(firebaseDb, "users", user.uid))
  if (!userSnap.exists()) return false
  const roleId = userSnap.data().adminRoleId
  if (typeof roleId !== "string" || roleId.trim() === "") return false
  const roleSnap = await getDoc(doc(firebaseDb, "adminRoles", roleId))
  if (userSnap.data().accountStatus !== "active") return false
  if (!roleSnap.exists() || roleSnap.data().isActive !== true) return false

  const permissions = roleSnap.data().sidebarPermissions

  return token.claims.superAdmin === true ||
    (Array.isArray(permissions) &&
      (permissions.includes("stay-approvals") ||
       permissions.includes("stay-listings")))
}

export function watchPendingStays(onData: (items: StayListing[]) => void, onError: (message: string) => void): Unsubscribe {
  return onSnapshot(query(listings, where("approvalStatus", "==", "pending")),
    (snapshot) => onData(snapshot.docs.map((item) => convertListing(item.id, item.data()))),
    (err) => onError(err.message))
}

export async function uploadStayPhotos(files: File[]): Promise<string[]> {
  const userId = uidOrThrow()
  if (files.length < 1 || files.length > 8) throw new Error("Choose 1–8 photos.")
  const uploads = files.map(async (file) => {
    if (!file.type.startsWith("image/") || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) throw new Error("Photos must be JPG, PNG or WebP and no more than 8 MB each.")
    const safeExtension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
    const path = `stays/${userId}/${crypto.randomUUID()}.${safeExtension}`
    const object = ref(firebaseStorage, path)
    await uploadBytes(object, file, { contentType: file.type })
    return getDownloadURL(object)
  })
  return Promise.all(uploads)
}

export async function submitStayListing(draft: StayListingDraft): Promise<string> {
  const ownerId = uidOrThrow()
  validateStayDraft(draft)
  const result = await addDoc(listings, {
    ...draft, title: draft.title.trim(), description: draft.description.trim(), area: draft.area.trim(),
    ownerId, approvalStatus: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
  return result.id
}

export function watchStayRequests(field: "ownerId" | "guestId", userId: string, onData: (items: StayRequest[]) => void, onError: (message: string) => void): Unsubscribe {
  return onSnapshot(query(requests, where(field, "==", userId)),
    (snapshot) => onData(snapshot.docs.map((item) => convertRequest(item.id, item.data()))),
    (err) => onError(err.message))
}

/** Request only; does not reserve inventory, quote a final price, or process payments. */
export async function sendStayRequest(stayId: string, checkIn: string, checkOut: string, guestCount: number, message: string): Promise<string> {
  const guestId = uidOrThrow()
  validateStayDates(checkIn, checkOut)
  if (!Number.isInteger(guestCount) || guestCount < 1) throw new Error("Enter a valid guest count.")
  if (message.length > 500) throw new Error("Your message must be under 500 characters.")
  const snapshot = await getDoc(doc(listings, stayId))
  if (!snapshot.exists()) throw new Error("This accommodation is no longer listed.")
  const stay = convertListing(snapshot.id, snapshot.data())
  if (stay.approvalStatus !== "approved") throw new Error("This accommodation is not accepting requests.")
  if (stay.ownerId === guestId) throw new Error("You cannot request your own accommodation.")
  if (guestCount > stay.maxGuests) throw new Error("This stay cannot accommodate that many guests.")
  const result = await addDoc(requests, {
    stayId, stayTitle: stay.title, ownerId: stay.ownerId, guestId, checkIn, checkOut, guestCount,
    message: message.trim(), status: "pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
  return result.id
}

export async function changeStayRequestStatus(id: string, status: "cancelled" | "declined"): Promise<void> {
  uidOrThrow()
  await updateDoc(doc(requests, id), { status, updatedAt: serverTimestamp() })
}

/** Only server-claimed or existing active-role admins may review; Firestore rules enforce it. */
export async function reviewStayListing(id: string, status: "approved" | "rejected", note: string): Promise<void> {
  const reviewedBy = uidOrThrow()
  // Approval notes do not belong on public listing documents.
  const reviewNote = status === "approved" ? "" : note.trim()
  if (reviewNote.length > 500) throw new Error("Review note must be 500 characters or less.")
  if (status === "rejected" && reviewNote.length < 10) throw new Error("Please explain why this listing was rejected (at least 10 characters).")
  await updateDoc(doc(listings, id), {
    approvalStatus: status, reviewNote, reviewedBy,
    reviewedAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
}
