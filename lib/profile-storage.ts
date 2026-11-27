import type { ProfileValues } from "@/schemas/profile-schema"

const PROFILE_STORAGE_KEY = "plotvisitor-profile"

export const PROFILE_STORAGE_EVENT = "plotvisitor-profile-change"

export interface StoredProfile extends ProfileValues {
  profileImage: string
  businessLogo: string
  updatedAt: string
}

export const emptyStoredProfile: StoredProfile = {
  fullName: "",
  email: "",
  phone: "",
  cnic: "",
  businessName: "",
  profileImage: "",
  businessLogo: "",
  updatedAt: "",
}

export const getStoredProfile = (): StoredProfile => {
  if (typeof window === "undefined") {
    return emptyStoredProfile
  }

  try {
    const storedProfile = window.localStorage.getItem(
      PROFILE_STORAGE_KEY
    )

    if (!storedProfile) {
      return emptyStoredProfile
    }

    const parsedProfile = JSON.parse(
      storedProfile
    ) as Partial<StoredProfile>

    return {
      fullName:
        typeof parsedProfile.fullName === "string"
          ? parsedProfile.fullName
          : "",
      email:
        typeof parsedProfile.email === "string"
          ? parsedProfile.email
          : "",
      phone:
        typeof parsedProfile.phone === "string"
          ? parsedProfile.phone
          : "",
      cnic:
        typeof parsedProfile.cnic === "string"
          ? parsedProfile.cnic
          : "",
      businessName:
        typeof parsedProfile.businessName === "string"
          ? parsedProfile.businessName
          : "",
      profileImage:
        typeof parsedProfile.profileImage === "string"
          ? parsedProfile.profileImage
          : "",
      businessLogo:
        typeof parsedProfile.businessLogo === "string"
          ? parsedProfile.businessLogo
          : "",
      updatedAt:
        typeof parsedProfile.updatedAt === "string"
          ? parsedProfile.updatedAt
          : "",
    }
  } catch {
    return emptyStoredProfile
  }
}

export const saveStoredProfile = (
  profile: StoredProfile
) => {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify(profile)
  )

  window.dispatchEvent(new Event(PROFILE_STORAGE_EVENT))
}

export const calculateProfileCompletion = (
  profile: StoredProfile
) => {
  const completionFields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.cnic,
    profile.businessName,
    profile.profileImage,
    profile.businessLogo,
  ]

  const completedFields = completionFields.filter(
    (value) => value.trim().length > 0
  ).length

  return Math.round(
    (completedFields / completionFields.length) * 100
  )
}

export const fileToDataUrl = (
  file: File
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }

      reject(new Error("Unable to read image."))
    }

    reader.onerror = () => {
      reject(new Error("Unable to read image."))
    }

    reader.readAsDataURL(file)
  })
}