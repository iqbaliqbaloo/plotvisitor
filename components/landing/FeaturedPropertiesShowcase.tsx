"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "motion/react"

import {
  ArrowUpRight,
  Bath,
  BedDouble,
  MapPin,
  Ruler,
} from "lucide-react"

import type { Property } from "@/lib/data/properties"

import {
  watchHomepageTopProperties,
} from "@/lib/firebase/properties"

import {
  firebasePropertyToUiProperty,
  firebaseTimestampToMillis,
} from "@/lib/firebase/property-ui"

import { formatPriceLacs } from "@/lib/property-utils"
import FeaturedPropertySaveButton from "./FeaturedPropertySaveButton"

function useNearViewport() {
  const sectionRef = useRef<HTMLElement>(null)
  const [nearViewport, setNearViewport] = useState(false)

  useEffect(() => {
    const element = sectionRef.current
    if (!element) return

    if (!("IntersectionObserver" in window)) {
      setNearViewport(true)
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNearViewport(true)
          observer.disconnect()
        }
      },
      { rootMargin: "600px" }
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { sectionRef, nearViewport }
}
const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.55,
      ease: "easeOut" as const,
    },
  },
}

type PropertyPreview = Pick<Property,
  "slug" | "title" | "city" | "location" |
  "priceLacs" | "featured" | "images" |
  "bedrooms" | "bathrooms" | "area"
>

const FeaturedPropertiesShowcase = ({
  initialProperties,
}: {
  initialProperties?: PropertyPreview[]
} = {}) => {
  const { sectionRef, nearViewport } = useNearViewport()
  const [properties, setProperties] = useState<PropertyPreview[]>(initialProperties ?? [])
  const [loading, setLoading] = useState(initialProperties === undefined); const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!nearViewport) return
    const unsubscribe = watchHomepageTopProperties(
      (firebaseProperties) => {
        const sortedProperties = firebaseProperties.filter(item => item.approvalStatus?.trim().toLowerCase() === "approved")
          .sort((a, b) => {
            const aFeatured = a.featured === true
            const bFeatured = b.featured === true

            if (aFeatured !== bFeatured) {
              return bFeatured ? 1 : -1
            }

            return (
              firebaseTimestampToMillis(b.createdAt) -
              firebaseTimestampToMillis(a.createdAt)
            )
          })
          .map(firebasePropertyToUiProperty)

        const seenProperties = new Set<string>()

        const sorted = sortedProperties.filter((property) => {
          const id = String(
            property.propertyId || property.slug || ""
          ).trim()

          if (!id) return false

          if (seenProperties.has(id)) {
            return false
          }

          seenProperties.add(id)
          return true
        })

        setProperties(sorted); setLoadError(false)
        setLoading(false)
      },

      (error) => { setLoadError(true);
        console.error(
          "Unable to load featured properties:",
          error
        )

        setLoading(false)
      }
    )

    return unsubscribe
  }, [nearViewport])

  const items = useMemo(
    () => properties.slice(0, 8),
    [properties]
  )

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-white py-3 sm:py-4 lg:py-5">
      <div className="hidden pointer-events-none absolute -top-40 right-0 size-[420px] rounded-full bg-gold/5 blur-[100px]" />

      <div className="hidden pointer-events-none absolute -bottom-40 left-0 size-[420px] rounded-full bg-emerald-900/5 blur-[100px]" />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{
            opacity: 0,
            y: 24,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: 0.6,
          }}
          className="mb-4 block sm:mb-5"
        >
<div className="mx-auto mb-5 max-w-[1200px] text-center sm:mb-6">
  <div className="flex items-center justify-center gap-3">
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
    <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">Property Listings</p>
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
  </div>
  <h2 id="pv-new-listings-heading" className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]">
    New{" "}
    <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
      Listings
      <svg aria-hidden="true" viewBox="0 0 210 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]" fill="none">
        <path d="M5 10C65 2 146 2 205 9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </span>
  </h2>
  <p className="pv-home-section-description mx-auto mt-1.5 max-w-[950px] text-[12px] leading-5 text-[#64748B] sm:text-[14px]">
    Explore featured properties and the latest homes, plots and investment opportunities across Pakistan.
  </p>
</div>

</motion.div>

        {loading ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="aspect-[16/10] animate-pulse bg-slate-200 sm:aspect-[16/11]" />

                <div className="space-y-3 p-4 sm:p-5">
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />

                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />

                  <div className="h-6 w-28 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div role="status" className="rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center">
            <p className="text-sm font-medium text-[#102B4D]">
              Property listings could not be loaded. Please try again later.
            </p>
          </div>
        ) : items.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial={false} animate="visible"
            className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-4"
          >
            {items.map((property) => {
              const image =
                property.images?.[0]

              return (
                <motion.article
                  key={property.slug}
                  variants={cardVariants}
                  
                  className="pv-featured-property-card group relative min-w-0 overflow-hidden rounded-2xl border border-[#DCE3EC] bg-white shadow-[0_4px_13px_rgba(11,31,58,0.07)] transition-[border-color,box-shadow] duration-200 hover:border-[#D5A52A] hover:shadow-[0_7px_17px_rgba(11,31,58,0.10)]"
                >
                  <Link
                    href={`/portal/properties/${property.slug}`} prefetch={false}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 sm:aspect-[16/11]">
                      {image ? (
                        <motion.div
                          className="absolute inset-0"
                          
                          transition={{
                            duration: 0.6,
                          }}
                        >
                          <Image
                            src={image}
                            alt={property.title}
                            fill
                            sizes="(max-width: 619px) 50vw, (max-width: 1279px) 50vw, 25vw"
                            quality={70}
                            loading="lazy"
                            className="object-cover"
                          />
                        </motion.div>
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                          Property Image
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/5" />

                      {/* PV_NEW_LISTINGS_V3 */}
                      {image && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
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

                      <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-3">
                        {property.featured && (
                          <span className="rounded-full bg-[#D5A52A] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-black shadow-sm">
                            FEATURED
                          </span>
                        )}

                        
                      </div>

                      

                      <div className="absolute bottom-3 left-3 right-3 flex min-w-0 items-center gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                        <MapPin className="size-4 shrink-0 text-gold" />

                        <p className="line-clamp-1 min-w-0 text-[10px] font-medium text-white sm:text-xs">
                          {property.location ||
                            property.city}
                        </p>
                      </div>
                    </div>
                  </Link>

                  <FeaturedPropertySaveButton propertySlug={property.slug} />
                  <div className="pv-featured-property-body p-3 sm:p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-emerald-700 sm:text-[9px]">
                          {property.city}
                        </p>

                        <Link
                          href={`/portal/properties/${property.slug}`} prefetch={false}
                        >
                          <h3 className="mt-1 line-clamp-2 min-h-[40px] text-sm font-bold leading-5 text-slate-900 transition-colors group-hover:text-[#B58A2A] sm:min-h-[44px] sm:text-base">
                            {property.title}
                          </h3>
                        </Link>
                      </div>

                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition-all duration-200 group-hover:bg-gold group-hover:text-slate-950 sm:size-9">
                        <ArrowUpRight className="size-4" />
                      </span>
                    </div>

                    <p className="pv-featured-property-price mt-3 text-lg font-black text-gold sm:mt-4 sm:text-xl">
                      {formatPriceLacs(
                        property.priceLacs
                      )}
                    </p>

                    <div className="pv-featured-property-specs mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-slate-100 pt-3 text-[9px] font-medium text-slate-500 sm:mt-4 sm:gap-x-4 sm:pt-4 sm:text-[10px]">
                      {property.bedrooms > 0 && (
                        <span className="flex items-center gap-1">
                          <BedDouble className="size-3.5 text-emerald-700" />

                          {property.bedrooms} Beds
                        </span>
                      )}

                      {property.bathrooms > 0 && (
                        <span className="flex items-center gap-1">
                          <Bath className="size-3.5 text-emerald-700" />

                          {property.bathrooms} Baths
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <Ruler className="size-3.5 text-emerald-700" />

                        {property.area}
                      </span>
                    </div>

                    <Link
                      href={`/portal/properties/${property.slug}`} prefetch={false}
                      className="pv-featured-property-button mt-3 flex items-center justify-between rounded-lg min-h-11 bg-[#102B4D] px-3.5 py-2.5 text-[11px] font-bold text-white transition-colors duration-200 hover:bg-[#173A5B] sm:mt-4 sm:text-xs"
                    >
                      View Property

                      <ArrowUpRight className="size-4 shrink-0" />
                    </Link>
                  </div>
                </motion.article>
              )
            })}
          </motion.div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              No approved properties are currently available.
            </p>
          </div>
        )}

        {!loading && !loadError && items.length > 0 && (
          <div className="mt-4 flex justify-center sm:mt-5">
            <Link
              href="/portal/properties/search"
              className="pv-home-action group inline-flex min-h-11 w-full max-w-[280px] items-center justify-center gap-2 rounded-[16px] border border-[#D5A52A] px-5 py-2 text-center text-[13px] font-semibold text-[#0B1F3A] shadow-sm sm:min-h-12 sm:min-w-[240px] sm:text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
            >
              Browse All Properties

              <ArrowUpRight className="size-4 shrink-0" />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedPropertiesShowcase







