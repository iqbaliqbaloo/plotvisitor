"use client"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  Clock3,
} from "lucide-react"

import {
  onAuthStateChanged,
} from "firebase/auth"

import {
  type FirebaseProperty,
  watchApprovedProperties,
} from "@/lib/firebase/properties"

import {
  firebasePropertyToUiProperty,
} from "@/lib/firebase/property-ui"

import {
  getRecentlyViewedPropertySlugs,
} from "@/lib/firebase/recently-viewed"

import {
  firebaseAuth,
} from "@/lib/firebase/client"

import {
  cn,
} from "@/lib/utils"

import PropertyCard from "@/components/portal/PropertyCard"

import ViewToggle from "@/components/portal/ViewToggle"

type ViewMode =
  | "grid"
  | "list"

const RecentlyViewedClient =
  () => {
    const [
      recentlyViewedSlugs,
      setRecentlyViewedSlugs,
    ] =
      useState<
        string[]
      >([])

    const [
      firebaseProperties,
      setFirebaseProperties,
    ] =
      useState<
        FirebaseProperty[]
      >([])

    const [
      viewMode,
      setViewMode,
    ] =
      useState<ViewMode>(
        "list"
      )

    const [
      isLoading,
      setIsLoading,
    ] =
      useState(true)

    const [
      error,
      setError,
    ] =
      useState<
        string | null
      >(null)

    useEffect(() => {
      let authReady =
        false

      let propertiesReady =
        false

      const updateLoading =
        () => {
          if (
            authReady &&
            propertiesReady
          ) {
            setIsLoading(
              false
            )
          }
        }

      const unsubscribeProperties =
        watchApprovedProperties(
          (
            properties
          ) => {
            setFirebaseProperties(
              properties
            )

            propertiesReady =
              true

            updateLoading()
          },

          (
            propertyError
          ) => {
            console.error(
              "RecentlyViewedClient: property listener failed",
              propertyError
            )

            setError(
              "Unable to load properties"
            )

            propertiesReady =
              true

            updateLoading()
          }
        )

      const unsubscribeAuth =
        onAuthStateChanged(
          firebaseAuth,

          (
            user
          ) => {
            if (!user) {
              setRecentlyViewedSlugs(
                []
              )

              setError(
                null
              )

              authReady =
                true

              updateLoading()

              return
            }

            void (async () => {
              try {
                const slugs =
                  await getRecentlyViewedPropertySlugs()

                setRecentlyViewedSlugs(
                  slugs
                )

                setError(
                  null
                )
              } catch (
                caughtError
              ) {
                console.error(
                  "RecentlyViewedClient: failed to load recently viewed properties",
                  caughtError
                )

                setError(
                  "Unable to load your recently viewed properties"
                )
              } finally {
                authReady =
                  true

                updateLoading()
              }
            })()
          }
        )

      return () => {
        unsubscribeAuth()
        unsubscribeProperties()
      }
    }, [])

    const recentlyViewedProperties =
      useMemo(() => {
        const liveProperties =
          firebaseProperties.map(
            firebasePropertyToUiProperty
          )

        return recentlyViewedSlugs
          .map(
            (
              identifier
            ) =>
              liveProperties.find(
                (
                  property
                ) =>
                  property.slug ===
                    identifier ||
                  property.propertyId ===
                    identifier
              )
          )
          .filter(
            (
              property
            ): property is NonNullable<
              typeof property
            > =>
              property !==
              undefined
          )
      }, [
        firebaseProperties,
        recentlyViewedSlugs,
      ])

    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Recently Viewed
            </h1>

            <p className="text-sm text-muted-foreground">
              {
                recentlyViewedProperties.length
              }{" "}
              {recentlyViewedProperties.length ===
              1
                ? "property"
                : "properties"}{" "}
              viewed
            </p>
          </div>

          <ViewToggle
            value={
              viewMode
            }
            onChange={
              setViewMode
            }
          />
        </div>

        {isLoading ? (
          <div className="flex min-h-80 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
            Loading recently viewed properties...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : recentlyViewedProperties.length >
          0 ? (
          <div
            className={cn(
              "grid gap-5",

              viewMode ===
                "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {recentlyViewedProperties.map(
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
          <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card p-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Clock3 className="size-6" />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-foreground">
                No recently viewed properties
              </h2>

              <p className="max-w-sm text-sm text-muted-foreground">
                Properties you open and view will appear here.
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

export default RecentlyViewedClient