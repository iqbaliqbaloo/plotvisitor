"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Building2, MapPin, Ruler, ArrowUpRight } from "lucide-react"

import {
  watchApprovedProperties,
  type FirebaseProperty
} from "@/lib/firebase/properties"

import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"

type Props = {
  ownerId: string
  currentId: string
  currentSlug: string
  currentPropertyId: string
}

function formatPrice(property: FirebaseProperty) {
  const price =
    typeof property.price === "number" && property.price > 0
      ? property.price
      : typeof property.priceLacs === "number"
        ? property.priceLacs * 100000
        : 0

  if (!Number.isFinite(price) || price <= 0) {
    return ""
  }

  const amount = (number: number) =>
    number.toLocaleString("en-PK", {
      maximumFractionDigits: 2
    })

  if (price >= 10000000) {
    return "PKR " + amount(price / 10000000) + " Crore"
  }

  if (price >= 100000) {
    return "PKR " + amount(price / 100000) + " Lakh"
  }

  return "PKR " + amount(price)
}

function getImage(property: FirebaseProperty) {
  const images = [
    ...(Array.isArray(property.imageUrls) ? property.imageUrls : []),
    ...(Array.isArray(property.images) ? property.images : [])
  ]

  return images.find(
    image => typeof image === "string" && image.trim().length > 0
  )
}

function getArea(property: FirebaseProperty) {
  if (typeof property.area === "string" && property.area.trim()) {
    return property.area
  }

  if (typeof property.size === "number" && property.size > 0) {
    return [property.size, property.sizeUnit]
      .filter(Boolean)
      .join(" ")
  }

  return ""
}

function dateValue(value: unknown) {
  if (!value) return 0

  if (typeof value === "object" && value !== null) {
    if ("seconds" in value && typeof value.seconds === "number") {
      return value.seconds * 1000
    }

    if ("toMillis" in value &&
        typeof value.toMillis === "function") {
      return value.toMillis() as number
    }
  }

  if (typeof value === "string") {
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : 0
  }

  return 0
}

export default function MoreAgentListings({
  ownerId,
  currentId,
  currentSlug,
  currentPropertyId
}: Props) {
  const [properties, setProperties] = useState<FirebaseProperty[]>([])

  useEffect(() => {
    if (!ownerId.trim()) return

    let active = true

    const unsubscribe = watchApprovedProperties(
      items => {
        if (!active) return

        const filtered = items
          .filter(item => {
            if (item.ownerId !== ownerId) return false

            if (
              item.id === currentId ||
              (currentSlug && item.slug === currentSlug) ||
              (currentPropertyId && item.propertyId === currentPropertyId)
            ) {
              return false
            }

            if (
              String(item.approvalStatus).toLowerCase() !== "approved"
            ) {
              return false
            }

            const status = String(item.status || "").toLowerCase()

            if (
              ["inactive", "expired", "rejected", "sold", "deleted"]
                .includes(status)
            ) {
              return false
            }

            return true
          })
          .sort(
            (a, b) =>
              dateValue(b.createdAt) - dateValue(a.createdAt)
          )
          .slice(0, 3)

        setProperties(filtered)
      },
      error => {
        console.error("Agent listings unavailable:", error)
        if (active) setProperties([])
      }
    )

    return () => {
      active = false
      unsubscribe()
    }
  }, [ownerId, currentId, currentSlug, currentPropertyId])

  if (!ownerId || properties.length === 0) {
    return null
  }

  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <Building2
          className="size-5 text-[#B58A2A]"
          strokeWidth={1.8}
        />

        <h2 className="text-lg font-bold text-[#102B4D] dark:text-foreground">
          More Listings by This Agent
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {properties.map(item => {
          const href =
            "/portal/properties/" +
            encodeURIComponent(item.slug || item.id)

          const price = formatPrice(item)
          const area = getArea(item)
          const photo = getImage(item)

          const purpose =
            String(item.purpose || item.listingType || "")
              .toLowerCase()

          const isRent =
            purpose.includes("rent")

          const location = [
            item.location,
            item.city
          ]
            .filter(Boolean)
            .filter((value, index, list) =>
              list.indexOf(value) === index
            )
            .join(", ")

          return (
            <article
              key={item.id}
              className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C9A227] hover:shadow-md motion-reduce:transform-none"
            >
              <Link
                href={href}
                className="relative block"
                aria-label={"View " + item.title}
              >
                <PropertyThumbnail
                  src={photo}
                  className="h-44 w-full overflow-hidden"
                >
                  <span className="absolute left-2 top-2 rounded-full bg-[#102B4D] px-2.5 py-1 text-[11px] font-semibold text-white">
                    {isRent ? "For Rent" : "For Sale"}
                  </span>
                </PropertyThumbnail>

                {/* PV_AGENT_WATERMARK_V1 */}
                {photo && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-44 items-center justify-center"
                  >
                    <Image
                      src="/pv-logo-footer.png"
                      alt=""
                      width={90}
                      height={70}
                      className="h-auto w-[65px] object-contain opacity-30 sm:w-[80px]"
                    />
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-2 p-3">
                <Link
                  href={href}
                  className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#102B4D] hover:text-[#B58A2A] dark:text-foreground"
                >
                  {item.title}
                </Link>

                {price && (
                  <p className="text-lg font-bold text-[#B58A2A]">
                    {price}
                  </p>
                )}

                {location && (
                  <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    <span className="line-clamp-2">{location}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {area && (
                    <span className="flex items-center gap-1">
                      <Ruler className="size-3.5 text-[#B58A2A]" />
                      {area}
                    </span>
                  )}

                  {(item.propertyType || item.type) && (
                    <span>
                      {String(item.propertyType || item.type)}
                    </span>
                  )}
                </div>

                <Link
                  href={href}
                  className="mt-auto inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#102B4D] px-3 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#173D68] active:scale-[0.98] motion-reduce:transform-none"
                >
                  View Property
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
