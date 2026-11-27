import Link from "next/link"
import {
  Bath,
  BedDouble,
  MapPin,
  Ruler,
} from "lucide-react"

import type { Property } from "@/lib/data/properties"
import { formatPriceLacs } from "@/lib/property-utils"
import { Badge } from "@/components/ui/badge"
import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"
import PropertySaveShareButtons from "./SaveShareButtons"

interface PropertyCardProps {
  property: Property
  viewMode?: "grid" | "list"
  compact?: boolean
}

const PropertyCard = ({
  property,
  viewMode = "grid",
  compact = true,
}: PropertyCardProps) => {
  const cardImage = property.images?.[0]
  const propertyHref = `/portal/properties/${property.slug}`

  if (viewMode === "list") {
    return (
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-colors duration-300 hover:border-gold">
        <div className="flex flex-col sm:flex-row">
          <Link
            href={propertyHref}
            aria-label={`View ${property.title}`}
            className="w-full shrink-0 sm:w-56 md:w-64"
          >
            <PropertyThumbnail
              src={cardImage}
              className="h-48 w-full sm:h-full sm:min-h-48"
            >
              <Badge
                className={
                  property.featured
                    ? "absolute left-3 top-3 z-20 rounded-full border-0 bg-[#D3A521] px-4 py-1.5 text-[11px] font-bold tracking-wide text-black hover:bg-[#D3A521]"
                    : "absolute left-3 top-3 z-20 cursor-default"
                }
              >
                {property.featured
                  ? "FEATURED"
                  : property.purpose === "Sale"
                    ? "For Sale"
                    : "For Rent"}
              </Badge>
            </PropertyThumbnail>
          </Link>

          <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5 sm:gap-3 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-sm font-bold text-gold sm:text-lg">
                  {formatPriceLacs(property.priceLacs)}
                </span>

                <Link
                  href={propertyHref}
                  className="mt-1 block"
                >
                  <h3 className="line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-gold sm:line-clamp-1 sm:text-base">
                    {property.title}
                  </h3>
                </Link>
              </div>

              <PropertySaveShareButtons
                title={property.title}
                propertySlug={property.slug}
              />
            </div>

            <p className="line-clamp-2 flex items-start gap-1 text-xs text-muted-foreground sm:gap-1.5 sm:text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0" />

              <span>{property.location}</span>
            </p>

            <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-2 text-[11px] text-muted-foreground sm:gap-x-5 sm:gap-y-2 sm:pt-3 sm:text-xs">
              {property.bedrooms > 0 && (
                <span className="flex items-center gap-1.5">
                  <BedDouble className="size-4" />
                  {property.bedrooms} Beds
                </span>
              )}

              {property.bathrooms > 0 && (
                <span className="flex items-center gap-1.5">
                  <Bath className="size-4" />
                  {property.bathrooms} Baths
                </span>
              )}

              <span className="flex items-center gap-1.5">
                <Ruler className="size-4" />
                {property.area}
              </span>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className={`group relative flex h-full flex-col overflow-hidden border border-border bg-card transition-all duration-200 hover:border-gold ${
        compact
          ? "rounded-xl shadow-sm hover:-translate-y-0.5 hover:shadow-md"
          : "rounded-2xl shadow-md"
      }`}>
      <Link
        href={propertyHref}
        aria-label={`View ${property.title}`}
        className="absolute inset-0 z-10 rounded-2xl"
      />
      <PropertyThumbnail
        className={compact ? "h-[156px] w-full overflow-hidden" : "aspect-4/3"}
        src={cardImage}
      >
        <div className="absolute top-0 right-0 left-0 z-20 flex w-full items-center justify-between gap-1.5 p-2">
          <Badge
            className={
              property.featured
                ? "relative z-20 rounded-full border-0 bg-[#D3A521] px-4 py-1.5 text-[11px] font-bold tracking-wide text-black hover:bg-[#D3A521]"
                : "cursor-default"
            }
          >
            {property.featured
              ? "FEATURED"
              : property.purpose === "Sale"
                ? "For Sale"
                : "For Rent"}
          </Badge>

          <div className="relative z-30">
            <PropertySaveShareButtons
              title={property.title}
              propertySlug={property.slug}
            />
          </div>
        </div>
      </PropertyThumbnail>

      <div className={compact
          ? "flex min-w-0 flex-1 flex-col gap-1.5 p-3"
          : "flex flex-1 flex-col gap-1 p-4"
        }>
        <h3 className={compact
          ? "line-clamp-2 min-h-[38px] text-[13px] font-semibold leading-[19px] text-[#102B4D]"
          : "line-clamp-1 text-base font-semibold text-foreground"
        }>
          {property.title}
        </h3>

        <span className={compact
          ? "text-[15px] font-bold leading-5 text-gold"
          : "text-lg font-bold text-gold"
        }>
          {formatPriceLacs(property.priceLacs)}
        </span>

        <p className={compact
          ? "flex min-w-0 items-center gap-1 overflow-hidden text-[11px] text-muted-foreground"
          : "line-clamp-1 flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground"
        }>
          <MapPin className="size-3.5 shrink-0" />
          {property.location}
        </p>

        <div className="mt-1 flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
          <span className="line-clamp-1 flex items-center gap-1">
            {property.bedrooms > 0 &&
              `${property.bedrooms} Beds | `}

            {property.bathrooms > 0 &&
              `${property.bathrooms} Baths | `}

            {property.area}
          </span>


        </div>
      </div>
    </div>
  )
}

export default PropertyCard


