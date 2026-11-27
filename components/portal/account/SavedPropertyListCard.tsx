"use client"

import Link from "next/link"
import {
  BedDouble,
  Bath,
  MapPin,
  Ruler,
} from "lucide-react"

import type { Property } from "@/lib/data/properties"
import { formatPriceLacs } from "@/lib/property-utils"
import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"
import SaveShareButtons from "@/components/portal/SaveShareButtons"

interface SavedPropertyListCardProps {
  property: Property
}

const SavedPropertyListCard = ({
  property,
}: SavedPropertyListCardProps) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col md:flex-row">
        <div className="w-full md:w-72 shrink-0">
          <PropertyThumbnail
            className="aspect-[4/3] md:h-full"
            src={property.images?.[0]}
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-gold">
                {formatPriceLacs(property.priceLacs)}
              </h3>

              <p className="mt-2 text-lg font-semibold">
                {property.title}
              </p>
            </div>

            <SaveShareButtons
              title={property.title}
              propertySlug={property.slug}
            />
          </div>

          <div className="mt-3 flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4" />
            <span className="line-clamp-1">
              {property.location}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <BedDouble className="size-4" />
              {property.bedrooms}
            </span>

            <span className="flex items-center gap-2">
              <Bath className="size-4" />
              {property.bathrooms}
            </span>

            <span className="flex items-center gap-2">
              <Ruler className="size-4" />
              {property.area}
            </span>
          </div>

          <Link
            href={`/portal/properties/${property.slug}`}
            className="mt-5 text-sm font-medium text-primary hover:underline"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SavedPropertyListCard