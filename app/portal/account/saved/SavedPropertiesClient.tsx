"use client"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  Heart,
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
  getSavedPropertySlugs,
} from "@/lib/firebase/saved-properties"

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

const SavedPropertiesClient =
  () => {
    const [
      savedSlugs,
      setSavedSlugs,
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
        "grid"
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
              "SavedPropertiesClient: property listener failed",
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
              setSavedSlugs(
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
                  await getSavedPropertySlugs()

                setSavedSlugs(
                  slugs
                )

                setError(
                  null
                )
              } catch (
                caughtError
              ) {
                console.error(
                  "SavedPropertiesClient: failed to load saved properties",
                  caughtError
                )

                setError(
                  "Unable to load your saved properties"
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

    const savedProperties =
      useMemo(() => {
        const liveProperties =
          firebaseProperties.map(
            firebasePropertyToUiProperty
          )

        return liveProperties.filter(
          (
            property
          ) =>
            savedSlugs.includes(
              property.slug
            ) ||
            savedSlugs.includes(
              property.propertyId
            )
        )
      }, [
        firebaseProperties,
        savedSlugs,
      ])

    return (
      <div className="flex w-full flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Saved Properties
            </h1>

            <p className="text-sm text-muted-foreground">
              {
                savedProperties.length
              }{" "}
              {savedProperties.length ===
              1
                ? "property"
                : "properties"}{" "}
              saved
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
            Loading saved properties...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : savedProperties.length >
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
            {savedProperties.map(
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
              <Heart className="size-6" />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-foreground">
                No saved properties
              </h2>

              <p className="max-w-sm text-sm text-muted-foreground">
                Properties you save by clicking the heart icon will appear here.
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

export default SavedPropertiesClient