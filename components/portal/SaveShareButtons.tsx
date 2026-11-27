"use client"

import { useEffect, useState } from "react"
import { Heart, Share2 } from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"

import {
  getSavedPropertySlugs,
  isPropertySaved,
  toggleSavedProperty,
} from "@/lib/firebase/saved-properties"
import { firebaseAuth } from "@/lib/firebase/client"
import { cn } from "@/lib/utils"

interface SaveShareButtonsProps {
  title: string
  propertySlug?: string
  hideSaveButton?: boolean
}

const SaveShareButtons = ({
  title,
  propertySlug,
  hideSaveButton = false,
}: SaveShareButtonsProps) => {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!propertySlug) return

    const syncSavedState = async () => {
      try {
        const uid = firebaseAuth.currentUser?.uid

        if (!uid) {
          setSaved(false)
          return
        }

        const nextSaved = await isPropertySaved(propertySlug)
        setSaved(nextSaved)
      } catch (error) {
        console.error(
          "SaveShareButtons: failed to read saved state",
          error
        )
        setSaved(false)
      }
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user) {
        setSaved(false)
        return
      }

      void syncSavedState()
    })

    void syncSavedState()

    return () => {
      unsubscribe()
    }
  }, [propertySlug])

  const handleSave = async () => {
    if (!propertySlug) return

    if (!firebaseAuth.currentUser) {
      window.location.assign("/auth")
      return
    }

    try {
      const nextSaved = await toggleSavedProperty(propertySlug)
      setSaved(nextSaved)

      const savedSlugs = await getSavedPropertySlugs()
      if (savedSlugs.length === 0) {
        setSaved(false)
      }
    } catch (error) {
      console.error(
        "SaveShareButtons: failed to persist save state",
        error
      )
    }
  }

  const handleShare = async () => {
    if (typeof navigator === "undefined") return

    if (navigator.share) {
      try {
        await navigator.share({
          title,
          url: window.location.href,
        })
      } catch {
        // User dismissed the share sheet.
      }

      return
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {!hideSaveButton && (
        <button
          type="button"
          onClick={handleSave}
          aria-pressed={saved}
          aria-label={saved ? "Remove from saved" : "Save property"}
          className={cn(
            "flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary transition-colors hover:border-gold",
            saved && "border-destructive bg-destructive/10 text-destructive"
          )}
        >
          <Heart className={cn("size-4", saved && "fill-current")} />
        </button>
      )}

      <button
        type="button"
        onClick={handleShare}
        aria-label="Share property"
        className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary transition-colors hover:border-gold"
      >
        <Share2 className="size-4" />
      </button>
    </div>
  )
}

export default SaveShareButtons
