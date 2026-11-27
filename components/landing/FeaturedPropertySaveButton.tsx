"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"

import { firebaseAuth } from "@/lib/firebase/client"
import {
  isPropertySaved,
  toggleSavedProperty,
} from "@/lib/firebase/saved-properties"

export default function FeaturedPropertySaveButton({
  propertySlug,
}: {
  propertySlug: string
}) {
  const [saved, setSaved] = useState(false)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let active = true

    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      async (user) => {
        if (!user) {
          if (active) setSaved(false)
          return
        }

        try {
          const result = await isPropertySaved(propertySlug)
          if (active && firebaseAuth.currentUser?.uid === user.uid) {
            setSaved(result)
          }
        } catch (error) {
          console.error("Failed to check saved property:", error)
        }
      }
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [propertySlug])

  async function handleSave() {
    if (pending) return

    if (!firebaseAuth.currentUser) {
      window.location.assign("/auth")
      return
    }

    setPending(true)

    try {
      const result = await toggleSavedProperty(propertySlug)
      setSaved(result)
    } catch (error) {
      console.error("Failed to save property:", error)
    } finally {
      setPending(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleSave}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save property"}
      className={`absolute right-3 top-3 z-20 flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white backdrop-blur-md transition-colors hover:bg-rose-600 disabled:opacity-60 sm:size-9 ${
        saved ? "bg-rose-600" : "bg-black/25"
      }`}
    >
      <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
    </button>
  )
}