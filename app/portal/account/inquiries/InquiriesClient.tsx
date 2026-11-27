"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ChevronRight,
  MessageCircleQuestion,
} from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"

import {
  properties,
  type Property,
} from "@/lib/data/properties"
import { getPropertyInquiries } from "@/lib/firebase/inquiries"
import type { PropertyInquiryRecord } from "@/lib/firebase/inquiries"
import { firebaseAuth } from "@/lib/firebase/client"
import { formatPriceLacs } from "@/lib/property-utils"
import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"

interface InquiryWithProperty {
  inquiry: PropertyInquiryRecord
  property: Property
}

const formatInquiryDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date))

const InquiriesClient = () => {
  const [inquiries, setInquiries] = useState<
    PropertyInquiryRecord[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const syncInquiries = async () => {
      try {
        const userInquiries = await getPropertyInquiries()
        setInquiries(userInquiries)
        setError(null)
      } catch (caughtError) {
        console.error(
          "InquiriesClient: failed to load inquiries",
          caughtError
        )
        setError("Unable to load your inquiries")
      } finally {
        setIsLoading(false)
      }
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user) {
        setInquiries([])
        setIsLoading(false)
        setError(null)
        return
      }

      void syncInquiries()
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const inquiriesWithProperties: InquiryWithProperty[] =
    inquiries
      .map((inquiry) => {
        const property = properties.find(
          (item) =>
            item.slug === inquiry.propertySlug
        )

        return property
          ? {
              inquiry,
              property,
            }
          : null
      })
      .filter(
        (
          item
        ): item is InquiryWithProperty =>
          item !== null
      )

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">
          Inquiries
        </h1>

        <p className="text-sm text-muted-foreground">
          {inquiriesWithProperties.length}{" "}
          {inquiriesWithProperties.length === 1
            ? "inquiry"
            : "inquiries"}
        </p>
      </div>

      {isLoading ? (
        <div className="flex min-h-80 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          Loading inquiries...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      ) : inquiriesWithProperties.length > 0 ? (
        <div className="flex flex-col gap-4">
          {inquiriesWithProperties.map(
            ({ inquiry, property }) => {
              const formattedDate = formatInquiryDate(
                inquiry.createdAt as string
              )

              return (
                <Link
                  key={inquiry.id}
                  href={`/portal/properties/${property.slug}`}
                  className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-gold"
                >
                  <article className="flex items-start gap-4">
                    <div className="w-28 shrink-0 sm:w-36">
                      <PropertyThumbnail
                        src={property.images[0]}
                        className="aspect-square rounded-xl"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="line-clamp-1 text-base font-semibold text-foreground">
                            {property.title}
                          </h2>

                          <p className="mt-1 text-base font-semibold text-foreground">
                            {formatPriceLacs(
                              property.priceLacs
                            )}
                          </p>
                        </div>

                        <ChevronRight className="mt-1 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                      </div>

                      <p className="line-clamp-2 text-sm text-muted-foreground">
                        {property.location}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-foreground">
                        You inquired about this property
                      </p>

                      <p className="text-sm text-muted-foreground">
                        Action: {inquiry.action} at{" "}
                        {formattedDate}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {formattedDate}
                      </p>
                    </div>
                  </article>
                </Link>
              )
            }
          )}
        </div>
      ) : (
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-6 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <MessageCircleQuestion className="size-6" />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-foreground">
              No inquiries yet
            </h2>

            <p className="max-w-sm text-sm text-muted-foreground">
              When you contact a dealer about a property,
              your inquiry will appear here.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default InquiriesClient