"use client"

import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"
import { usePropertyCursor } from "@/lib/firebase/use-property-cursor"

import { useMemo, useState } from "react"


import {
  firebasePropertyToUiProperty,
} from "@/lib/firebase/property-ui"
import { cn } from "@/lib/utils"
import PortalSectionHeader from "@/components/portal/PortalSectionHeader"
import PropertyCard from "@/components/portal/PropertyCard"
import ViewToggle from "@/components/portal/ViewToggle"

type ViewMode = "grid" | "list"

const FeaturedPropertiesClient = () => {
  const [viewMode, setViewMode] =
    useState<ViewMode>("grid")

  const {
    properties: firebaseProperties,
    loading,
    loadingMore,
    hasMore,
    error,
    loadMore
  } = usePropertyCursor("featured")

  const featuredProperties =
    useMemo(() => {
      return firebaseProperties
        .filter(
          (property) =>
            property.featured === true
        )
        .map(
          firebasePropertyToUiProperty
        )
    }, [firebaseProperties])

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <PortalSectionHeader title="Featured Listings" />

        <ViewToggle
          value={viewMode}
          onChange={setViewMode}
        />
      </div>

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Loading featured listings...
        </p>
            ) : error && featuredProperties.length === 0 ? (
        <ListingScrollTrigger
          hasMore={hasMore}
          error={error}
          onLoadMore={loadMore}
        />
      ) : featuredProperties.length > 0 ? (
        <div
          className={cn(
            "grid gap-5",
            viewMode === "grid"
              ? "grid-cols-2 sm:grid-cols-2 lg:grid-cols-4"
              : "grid-cols-1"
          )}
        >
          {featuredProperties.map((property) => (
            <PropertyCard
              key={property.propertyId}
              property={property}
              viewMode={viewMode}
            />
          ))}
          <ListingScrollTrigger
            hasMore={hasMore}
            loading={loadingMore}
            error={error}
            onLoadMore={loadMore}
          />
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No featured listings yet.
        </p>
      )}
    </div>
  )
}

export default FeaturedPropertiesClient