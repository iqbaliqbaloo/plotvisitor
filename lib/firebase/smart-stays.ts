"use client"

/**
 * PV_SMART_STAY_FIREBASE_V1
 * Step 3: Isolated Smart Stay Firebase adapter; no UI imports it yet.
 * IMPORTANT: Do not call submitSmartStayPending until the new local Firestore
 * rules are revised, compiled, tested and explicitly approved for deployment.
 * Never put owner-only address or entry details on stayListings documents.
 */
import { doc, writeBatch, serverTimestamp } from "firebase/firestore"
import { getDownloadURL, ref, uploadBytes } from "firebase/storage"
import { firebaseAuth, firebaseDb, firebaseStorage } from "@/lib/firebase/client"
import {
  validateSmartStayPrivateDetails,
  validateSmartStayPublicDetails,
  type SmartStayPhotoRecord,
  type SmartStayPrivateDetails,
  type SmartStayPublicDetails,
} from "@/lib/smart-stays-domain"
import type { StayListingDraft } from "@/lib/stays-domain"

/** The original 5-category/Lahore-only draft is unchanged for existing forms. */
export type SmartStaySubmissionDraft = Omit<StayListingDraft, "city" | "imageUrls"> & {
  city: string
  imageUrls: string[]
  smartStay: SmartStayPublicDetails
}

export type SmartStayLocalPhoto = {
  file: File
  room: string
  caption: string
  isCover: boolean
  order: number
}

function ownerIdOrThrow(): string {
  const uid = firebaseAuth.currentUser?.uid
  if (!uid) throw new Error("Please sign in before submitting a Short Stay listing.")
  return uid
}

/** Caller must persist and reuse this ID if a submission needs retrying. */
export function newSmartStaySubmissionId(): string {
  return crypto.randomUUID()
}

/**
 * Uploads to the Step 1 per-owner/per-listing Storage path.
 * Accepts 1–100 images, JPG/PNG/WebP, <=8MB each. Uploads are sequential to
 * avoid starting 100 parallel requests; photos are never stored in Firestore.
 * No upload occurs unless this function is explicitly called by the future UI.
 */
export async function uploadSmartStayTourPhotos(
  listingId: string,
  photos: SmartStayLocalPhoto[],
  onProgress?: (completed: number, total: number) => void,
): Promise<SmartStayPhotoRecord[]> {
  const ownerId = ownerIdOrThrow()
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(listingId)) throw new Error("Invalid Smart Stay submission ID.")
  if (photos.length < 1 || photos.length > 100) throw new Error("Select between 1 and 100 photos.")
  if (photos.filter(p => p.isCover).length !== 1) throw new Error("Select exactly one cover photo.")
  const orders = new Set<number>()
  for (const photo of photos) {
    if (!Number.isInteger(photo.order) || photo.order < 0 || orders.has(photo.order)) throw new Error("Photo ordering is invalid.")
    orders.add(photo.order)
    if (!photo.room.trim() || photo.room.length > 80 || photo.caption.length > 300) throw new Error("Invalid photo room or caption.")
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.file.type) || photo.file.size < 1 || photo.file.size > 8 * 1024 * 1024) {
      throw new Error("Each photo must be a JPG, PNG or WebP file of 8 MB or less.")
    }
  }
  const result: SmartStayPhotoRecord[] = []
  const sorted = [...photos].sort((a, b) => a.order - b.order)
  for (const [index, photo] of sorted.entries()) {
    // Fixed object names make retries overwrite impossible under create-only
    // Storage rules. The UI must reuse already-uploaded URLs on retry.
    const ext = photo.file.type === "image/png" ? "png" : photo.file.type === "image/webp" ? "webp" : "jpg"
    const object = ref(firebaseStorage, `stays/${ownerId}/${listingId}/${crypto.randomUUID()}.${ext}`)
    await uploadBytes(object, photo.file, { contentType: photo.file.type })
    const url = await getDownloadURL(object)
    result.push({ url, room: photo.room.trim(), caption: photo.caption.trim(), isCover: photo.isCover, order: photo.order })
    onProgress?.(index + 1, sorted.length)
  }
  return result
}

/**
 * Writes public and private records together; never sets approved status.
 * Precondition: the version-2 Firestore rules must be deployed after approval.
 * No UI uses this method yet. On a failed write, uploaded images remain for
 * recovery/cleanup; this function does not silently delete owner media.
 */
export async function submitSmartStayPending(
  listingId: string,
  draft: SmartStaySubmissionDraft,
  privateDetails: SmartStayPrivateDetails,
): Promise<string> {
  const ownerId = ownerIdOrThrow()
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(listingId)) throw new Error("Invalid Smart Stay submission ID.")
  if (privateDetails.ownerId !== ownerId) throw new Error("The owner ID does not match the signed-in user.")
  validateSmartStayPrivateDetails(privateDetails)
  validateSmartStayPublicDetails(draft.smartStay)
  if (draft.title.trim().length < 12 || draft.title.trim().length > 100) throw new Error("Title must be 12–100 characters.")
  if (draft.description.trim().length < 40 || draft.description.trim().length > 1500) throw new Error("Description must be 40–1,500 characters.")
  if (draft.city.trim().length < 2 || draft.city.length > 80 || draft.area.trim().length < 3 || draft.area.length > 80) throw new Error("Check the city and area.")
  if (!Number.isInteger(draft.nightlyRatePkr) || draft.nightlyRatePkr < 1000 || draft.nightlyRatePkr > 1000000) throw new Error("A valid nightly reference price is required for the existing guest catalog.")
  if (!Number.isInteger(draft.bedrooms) || draft.bedrooms < 1 || draft.bedrooms > 20 || !Number.isInteger(draft.bathrooms) || draft.bathrooms < 1 || draft.bathrooms > 20 || !Number.isInteger(draft.maxGuests) || draft.maxGuests < 1 || draft.maxGuests > 30) throw new Error("Invalid room or guest counts.")
  if (!["Apartment", "Entire home", "Private room", "Single room", "Guesthouse"].includes(draft.category)) throw new Error("Invalid legacy category mapping.")
  if (!["Private", "Shared", "Not applicable"].includes(draft.bathroomAccess)) throw new Error("Invalid bathroom access.")
  if (draft.imageUrls.length !== draft.smartStay.photoTour.length || draft.imageUrls.some((url, i) => url !== draft.smartStay.photoTour[i].url)) throw new Error("Photo gallery and tour URLs must match.")
  if (draft.city.trim() !== draft.smartStay.location.city.trim() || draft.area.trim() !== draft.smartStay.location.area.trim()) throw new Error("Location fields must match.")
  const publicRef = doc(firebaseDb, "stayListings", listingId)
  const privateRef = doc(firebaseDb, "stayPrivateDetails", listingId)
  const batch = writeBatch(firebaseDb)

  batch.set(publicRef, {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    city: draft.city.trim(),
    area: draft.area.trim(),
    ownerId,
    approvalStatus: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  batch.set(privateRef, { ...privateDetails, ownerId })

  await batch.commit()

  return listingId
}