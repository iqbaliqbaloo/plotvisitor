import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type DocumentData,
  type Unsubscribe,
} from "firebase/firestore"

import {
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage"

import {
  firebaseDb,
  firebaseStorage,
} from "@/lib/firebase/client"

export interface FirebaseUserProfile {
  uid: string
  fullName: string
  email: string
  phone: string
  cnic: string
  businessName: string
  profileImage: string
  businessLogo: string
  referralCode: string
  referredByCode: string
}

const emptyProfile: FirebaseUserProfile = {
  uid: "",
  fullName: "",
  email: "",
  phone: "",
  cnic: "",
  businessName: "",
  profileImage: "",
  businessLogo: "",
  referralCode: "",
  referredByCode: "",
}

const readString = (
  value: unknown,
  fallback = ""
) => {
  return typeof value === "string"
    ? value
    : fallback
}

async function generateReferralCode(
  uid: string
) {
  const encoder =
    new TextEncoder()

  const input =
    encoder.encode(
      `plotvisitor-referral:${uid}`
    )

  const digest =
    await crypto.subtle.digest(
      "SHA-256",
      input
    )

  const bytes =
    Array.from(
      new Uint8Array(digest)
    )

  return bytes
    .slice(0, 4)
    .map((byte) =>
      byte
        .toString(16)
        .padStart(2, "0")
    )
    .join("")
    .toUpperCase()
}

const normalizeReferralCode = (
  value?: string
) => {
  return (
    value
      ?.trim()
      .toUpperCase() ?? ""
  )
}

function mapUserProfile(
  uid: string,
  data: DocumentData | undefined
): FirebaseUserProfile {
  if (!data) {
    return {
      ...emptyProfile,
      uid,
    }
  }

  return {
    uid,

    fullName: readString(
      data.fullName ??
        data.name
    ),

    email: readString(
      data.email
    ),

    phone: readString(
      data.phone ??
        data.phoneNumber
    ),

    cnic: readString(
      data.cnic
    ),

    businessName: readString(
      data.businessName ??
        data.realEstateName
    ),

    profileImage: readString(
      data.profileImage ??
        data.profileImageUrl
    ),

    businessLogo: readString(
      data.businessLogo ??
        data.businessLogoUrl
    ),

    referralCode: readString(
      data.referralCode
    ),

    referredByCode: readString(
      data.referredByCode
    ),
  }
}

/*
 * Existing users created before referral support
 * may not have referralCode.
 *
 * This function automatically creates one
 * the first time they use the updated app.
 */
export async function ensureUserReferralCode(
  uid: string
) {
  const userRef =
    doc(
      firebaseDb,
      "users",
      uid
    )

  const snapshot =
    await getDoc(userRef)

  const existingCode =
    readString(
      snapshot.data()
        ?.referralCode
    )

  if (existingCode) {
    return existingCode
  }

  const referralCode =
    await generateReferralCode(
      uid
    )

  await setDoc(
    userRef,
    {
      uid,
      referralCode,
      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  )

  return referralCode
}

/*
 * Creates Firestore user immediately
 * when a new Firebase Auth account
 * is registered.
 */
export async function createInitialUserProfile({
  uid,
  fullName,
  email,
  phone,
  referredByCode,
}: {
  uid: string
  fullName: string
  email: string
  phone: string
  referredByCode?: string
}) {
  const referralCode =
    await generateReferralCode(
      uid
    )

  const normalizedReferredBy =
    normalizeReferralCode(
      referredByCode
    )

 await setDoc(
  doc(
    firebaseDb,
    "users",
    uid
  ),
  {
    uid,

    fullName:
      fullName.trim(),

    email:
      email.trim(),

    // Web field
    phone:
      phone.trim(),

    // Mobile-compatible field
    phoneNumber:
      phone.trim(),

    cnic: "",

    // Web field
    businessName: "",

    // Mobile-compatible field
    realEstateName: "",

    profileImage: "",

    // Web field
    businessLogo: "",

    // Mobile-compatible field
    realEstateLogo: "",

    referralCode,

    referredByCode:
      normalizedReferredBy,

    // IMPORTANT: mobile app requires this
    accountStatus: "active",

    // Normal customer account
    verificationStatus: "pending",

    role: "user",

    phoneVerified: false,

    emailVerified: false,

    deviceType: "web",

    deleteRequest: false,

    savedPropertyIds: [],

    recentlyViewedPropertyIds: [],

    createdAt:
      serverTimestamp(),

    updatedAt:
      serverTimestamp(),

    lastLoginDate:
      serverTimestamp(),
  },
  {
    merge: true,
  }
)

  return {
    referralCode,
    referredByCode:
      normalizedReferredBy,
  }
}

export function watchUserProfile(
  uid: string,
  callback: (
    profile: FirebaseUserProfile
  ) => void,
  onError?: (
    error: Error
  ) => void
): Unsubscribe {
  return onSnapshot(
    doc(
      firebaseDb,
      "users",
      uid
    ),
    (snapshot) => {
      callback(
        mapUserProfile(
          uid,
          snapshot.data()
        )
      )
    },
    (error) => {
      onError?.(error)
    }
  )
}

async function uploadProfileFile({
  uid,
  file,
  fileName,
}: {
  uid: string
  file: File
  fileName: string
}) {
  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase() ||
    "jpg"

  const fileRef =
    ref(
      firebaseStorage,
      `users/${uid}/profile/${fileName}.${extension}`
    )

  await uploadBytes(
    fileRef,
    file,
    {
      contentType:
        file.type,
    }
  )

  return getDownloadURL(
    fileRef
  )
}

export async function saveUserProfile({
  uid,
  values,
  profileImage,
  businessLogo,
  existingProfileImage,
  existingBusinessLogo,
}: {
  uid: string

  values: {
    fullName: string
    email: string
    phone: string
    cnic: string
    businessName: string
  }

  profileImage:
    | File
    | null

  businessLogo:
    | File
    | null

  existingProfileImage:
    string

  existingBusinessLogo:
    string
}) {
  let profileImageUrl =
    existingProfileImage

  let businessLogoUrl =
    existingBusinessLogo

  if (profileImage) {
    profileImageUrl =
      await uploadProfileFile({
        uid,
        file: profileImage,
        fileName:
          "profile-picture",
      })
  }

  if (businessLogo) {
    businessLogoUrl =
      await uploadProfileFile({
        uid,
        file: businessLogo,
        fileName:
          "business-logo",
      })
  }

  await setDoc(
    doc(
      firebaseDb,
      "users",
      uid
    ),
    {
      uid,

      fullName:
        values.fullName.trim(),

      email:
        values.email.trim(),

      phone:
        values.phone.trim(),

      cnic:
        values.cnic.trim(),

      businessName:
        values.businessName.trim(),

      profileImage:
        profileImageUrl,

      businessLogo:
        businessLogoUrl,

      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  )

  return {
    profileImageUrl,
    businessLogoUrl,
  }
}