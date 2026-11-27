"use client"

import { useEffect } from "react"

import { addRecentlyViewedProperty } from "@/lib/firebase/recently-viewed"

interface RecentlyViewedTrackerProps {
  propertySlug: string
}

const RecentlyViewedTracker = ({
  propertySlug,
}: RecentlyViewedTrackerProps) => {
  useEffect(() => {
    void addRecentlyViewedProperty(propertySlug)
  }, [propertySlug])

  return null
}

export default RecentlyViewedTracker