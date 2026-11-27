"use client"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import Link from "next/link"

import {
  Mail,
  Phone,
} from "lucide-react"

import type {
  Dealer,
} from "@/lib/data/dealers"

import type {
  FirebaseProperty,
} from "@/lib/firebase/properties"

import {
  getDealerById,
} from "@/lib/firebase/dealers"

import {
  watchApprovedProperties,
} from "@/lib/firebase/properties"

import {
  firebasePropertyToUiProperty,
} from "@/lib/firebase/property-ui"

import {
  cn,
} from "@/lib/utils"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

import {
  buttonVariants,
} from "@/components/ui/button"

import BackButton from "@/components/shared/BackButton"

import PropertyCard from "@/components/portal/PropertyCard"

import ViewToggle from "@/components/portal/ViewToggle"

type ViewMode =
  | "grid"
  | "list"

interface DealerDetailClientProps {
  dealerId: string
}

function getInitials(
  name: string
) {
  return name
    .split(" ")
    .map(
      (part) =>
        part[0]
    )
    .join("")
    .slice(
      0,
      2
    )
    .toUpperCase()
}

const DealerDetailClient = ({
  dealerId,
}: DealerDetailClientProps) => {
  const [
    dealer,
    setDealer,
  ] =
    useState<
      Dealer | null
    >(null)

  const [
    firebaseProperties,
    setFirebaseProperties,
  ] =
    useState<
      FirebaseProperty[]
    >([])

  const [
    loadingDealer,
    setLoadingDealer,
  ] =
    useState(true)

  const [
    loadingProperties,
    setLoadingProperties,
  ] =
    useState(true)

  const [
    viewMode,
    setViewMode,
  ] =
    useState<ViewMode>(
      "grid"
    )

  useEffect(() => {
    let cancelled =
      false

    void (async () => {
      try {
        const result =
          await getDealerById(
            dealerId
          )

        if (
          !cancelled
        ) {
          setDealer(
            result
          )
        }
      } catch (
        error
      ) {
        console.error(
          "Unable to load dealer:",
          error
        )
      } finally {
        if (
          !cancelled
        ) {
          setLoadingDealer(
            false
          )
        }
      }
    })()

    const unsubscribeProperties =
      watchApprovedProperties(
        (
          properties
        ) => {
          setFirebaseProperties(
            properties
          )

          setLoadingProperties(
            false
          )
        },

        (
          error
        ) => {
          console.error(
            "Unable to load dealer properties:",
            error
          )

          setLoadingProperties(
            false
          )
        }
      )

    return () => {
      cancelled =
        true

      unsubscribeProperties()
    }
  }, [
    dealerId,
  ])

  const properties =
    useMemo(() => {
      return firebaseProperties
        .filter(
          (
            property
          ) =>
            property.ownerId ===
            dealerId
        )
        .map(
          firebasePropertyToUiProperty
        )
    }, [
      firebaseProperties,
      dealerId,
    ])

  if (
    loadingDealer
  ) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading dealer...
        </p>
      </div>
    )
  }

  if (
    !dealer
  ) {
    return (
      <div className="flex w-full flex-col gap-6">
        <BackButton fallbackHref="/portal/dealers" />

        <div className="rounded-2xl border border-border bg-card p-10 text-center">
          <h1 className="text-lg font-semibold text-foreground">
            Dealer not found
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            This dealer account is no longer available.
          </p>
        </div>
      </div>
    )
  }

  const digits =
    dealer.phone.replace(
      /[^\d+]/g,
      ""
    )

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center gap-2">
        <BackButton fallbackHref="/portal/dealers" />

        <h1 className="flex-1 text-center text-lg font-semibold text-foreground">
          Dealer Profile
        </h1>

        <div className="size-5" />
      </div>

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6">
        <Avatar className="size-24 overflow-hidden">
          {dealer.image && (
            <AvatarImage
              src={
                dealer.image
              }
              alt={
                dealer.name
              }
              className="object-cover"
            />
          )}

          <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
            {getInitials(
              dealer.name
            )}
          </AvatarFallback>
        </Avatar>

        <div className="text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {
              dealer.name
            }
          </h2>

          {dealer.email && (
            <p className="mt-1 text-sm text-muted-foreground">
              {
                dealer.email
              }
            </p>
          )}

          {dealer.city && (
            <p className="mt-1 text-sm text-muted-foreground">
              {
                dealer.city
              }
            </p>
          )}

          {dealer.memberSince && (
            <p className="mt-1 text-xs text-muted-foreground">
              Member since{" "}
              {new Date(
                dealer.memberSince
              ).toLocaleDateString()}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {digits && (
            <Link
              href={`tel:${digits}`}
              className={cn(
                buttonVariants({
                  variant:
                    "outline",
                }),

                "gap-2 rounded-full"
              )}
            >
              <Phone className="size-4" />

              Call
            </Link>
          )}

          {dealer.email && (
            <Link
              href={`mailto:${dealer.email}`}
              className={cn(
                buttonVariants({
                  variant:
                    "outline",
                }),

                "gap-2 rounded-full"
              )}
            >
              <Mail className="size-4" />

              Email
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-foreground">
            Properties
          </h2>

          {!loadingProperties &&
            properties.length >
              0 && (
              <ViewToggle
                value={
                  viewMode
                }
                onChange={
                  setViewMode
                }
              />
            )}
        </div>

        {loadingProperties ? (
          <p className="rounded-xl border border-border bg-card py-8 text-center text-sm text-muted-foreground">
            Loading properties...
          </p>
        ) : properties.length >
          0 ? (
          <div
            className={cn(
              "grid gap-5",

              viewMode ===
                "grid"
                ? "grid-cols-2 sm:grid-cols-2 lg:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {properties.map(
              (
                property
              ) => (
                <PropertyCard
                  key={
                    property.propertyId ||
                    property.slug
                  }
                  property={
                    property
                  }
                  viewMode={
                    viewMode
                  }
                />
              )
            )}
          </div>
        ) : (
          <p className="rounded-xl border border-border bg-card py-6 text-center text-sm text-muted-foreground">
            This dealer has no approved properties yet.
          </p>
        )}
      </div>
    </div>
  )
}

export default DealerDetailClient