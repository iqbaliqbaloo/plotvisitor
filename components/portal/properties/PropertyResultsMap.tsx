"use client"

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import {
  Loader2,
  MapPin,
} from "lucide-react"

import type {
  Property,
} from "@/lib/data/properties"

const PAKISTAN_CENTER = {
  lat: 30.3753,
  lng: 69.3451,
}

interface GoogleMapLike {
  setCenter: (
    position: {
      lat: number
      lng: number
    }
  ) => void

  setZoom: (
    zoom: number
  ) => void
}

interface GoogleMarkerLike {
  setMap: (
    map:
      | GoogleMapLike
      | null
  ) => void
}

interface GoogleInfoWindowLike {
  setContent: (
    content: string
  ) => void

  open: (
    options: {
      map:
        GoogleMapLike

      anchor:
        GoogleMarkerLike
    }
  ) => void
}

interface GoogleMapsApi {
  maps: {
    Map: new (
      element: HTMLElement,
      options: {
        center: {
          lat: number
          lng: number
        }

        zoom: number

        gestureHandling?: string

        streetViewControl?: boolean

        fullscreenControl?: boolean

        mapTypeControl?: boolean
      }
    ) => GoogleMapLike

    Marker: new (
      options: {
        map:
          GoogleMapLike

        position: {
          lat: number
          lng: number
        }

        title?: string
      }
    ) => GoogleMarkerLike & {
      addListener?: (
        eventName: string,
        callback: () => void
      ) => void
    }

    InfoWindow: new () =>
      GoogleInfoWindowLike

    importLibrary?: (
      libraryName:
        | "maps"
        | "marker"
    ) => Promise<unknown>
  }
}

interface MapsWindow
  extends Window {
  google?: GoogleMapsApi

  __plotVisitorSearchMapsPromise?: Promise<GoogleMapsApi>

  __plotVisitorSearchMapsReady?: () => void

  gm_authFailure?: () => void
}

const getMapsWindow =
  () =>
    window as unknown as MapsWindow

const loadGoogleMaps =
  (): Promise<GoogleMapsApi> => {
    const mapsWindow =
      getMapsWindow()

    if (
      mapsWindow.google
        ?.maps
        ?.importLibrary
    ) {
      return Promise.resolve(
        mapsWindow.google
      )
    }

    if (
      mapsWindow
        .__plotVisitorSearchMapsPromise
    ) {
      return mapsWindow
        .__plotVisitorSearchMapsPromise
    }

    const apiKey =
      process.env
        .NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      return Promise.reject(
        new Error(
          "Google Maps API key is missing."
        )
      )
    }

    mapsWindow
      .__plotVisitorSearchMapsPromise =
      new Promise(
        (
          resolve,
          reject
        ) => {
          let settled =
            false

          const finish =
            () => {
              if (
                settled
              ) {
                return
              }

              const google =
                getMapsWindow()
                  .google

              if (
                google?.maps
                  ?.importLibrary
              ) {
                settled =
                  true

                resolve(
                  google
                )

                return
              }

              reject(
                new Error(
                  "Google Maps loaded but the Maps library is unavailable."
                )
              )
            }

          mapsWindow
            .__plotVisitorSearchMapsReady =
            finish

          mapsWindow
            .gm_authFailure =
            () => {
              if (
                settled
              ) {
                return
              }

              settled =
                true

              mapsWindow
                .__plotVisitorSearchMapsPromise =
                undefined

              reject(
                new Error(
                  "Google Maps rejected the current API key or website."
                )
              )
            }

          const existingScript =
            document.getElementById(
              "plotvisitor-google-maps"
            )

          if (
            existingScript
          ) {
            const waitForGoogle =
              window.setInterval(
                () => {
                  if (
                    getMapsWindow()
                      .google
                      ?.maps
                      ?.importLibrary
                  ) {
                    window.clearInterval(
                      waitForGoogle
                    )

                    finish()
                  }
                },
                100
              )

            window.setTimeout(
              () => {
                window.clearInterval(
                  waitForGoogle
                )

                if (
                  !settled
                ) {
                  reject(
                    new Error(
                      "Google Maps took too long to initialize."
                    )
                  )
                }
              },
              15000
            )

            return
          }

          const script =
            document.createElement(
              "script"
            )

          script.id =
            "plotvisitor-google-maps"

          script.src =
            `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
              apiKey
            )}&v=weekly&loading=async&callback=__plotVisitorSearchMapsReady`

          script.async =
            true

          script.addEventListener(
            "error",
            () => {
              mapsWindow
                .__plotVisitorSearchMapsPromise =
                undefined

              reject(
                new Error(
                  "Google Maps script failed to load."
                )
              )
            },
            {
              once:
                true,
            }
          )

          document.head.appendChild(
            script
          )
        }
      )

    return mapsWindow
      .__plotVisitorSearchMapsPromise
  }

interface PropertyResultsMapProps {
  properties: Property[]
}

const getLatitude = (
  property: Property
) => {
  const value =
    (
      property as Property & {
        latitude?: unknown
        coordinates?: {
          lat?: unknown
        }
      }
    ).latitude

  if (
    (typeof value === "number" && Number.isFinite(value) && value >= -90 && value <= 90)
  ) {
    return value
  }

  const coordinate =
    (
      property as Property & {
        coordinates?: {
          lat?: unknown
        }
      }
    ).coordinates?.lat

  return (typeof coordinate === "number" && Number.isFinite(coordinate) && coordinate >= -90 && coordinate <= 90)
    ? coordinate
    : undefined
}

const getLongitude = (
  property: Property
) => {
  const value =
    (
      property as Property & {
        longitude?: unknown
        coordinates?: {
          lng?: unknown
        }
      }
    ).longitude

  if (
    (typeof value === "number" && Number.isFinite(value) && value >= -180 && value <= 180)
  ) {
    return value
  }

  const coordinate =
    (
      property as Property & {
        coordinates?: {
          lng?: unknown
        }
      }
    ).coordinates?.lng

  return (typeof coordinate === "number" && Number.isFinite(coordinate) && coordinate >= -180 && coordinate <= 180)
    ? coordinate
    : undefined
}

const getPropertyPrice = (
  property: Property
) => {
  const extendedProperty =
    property as Property & {
      price?: unknown
      priceLacs?: unknown
    }

  if (
    typeof extendedProperty.price ===
    "number"
  ) {
    return `PKR ${extendedProperty.price.toLocaleString()}`
  }

  if (
    typeof extendedProperty.priceLacs ===
    "number"
  ) {
    return `PKR ${extendedProperty.priceLacs.toLocaleString()} Lac`
  }

  return ""
}

const escapeHtml = (
  value: string
) => {
  return value
    .replaceAll(
      "&",
      "&amp;"
    )
    .replaceAll(
      "<",
      "&lt;"
    )
    .replaceAll(
      ">",
      "&gt;"
    )
    .replaceAll(
      '"',
      "&quot;"
    )
    .replaceAll(
      "'",
      "&#039;"
    )
}

const PropertyResultsMap =
  ({
    properties,
  }: PropertyResultsMapProps) => {
    const mapElementRef =
      useRef<HTMLDivElement>(
        null
      )

    const mapRef =
      useRef<GoogleMapLike | null>(
        null
      )

    const markerRefs =
      useRef<
        GoogleMarkerLike[]
      >([])

    const [
      loading,
      setLoading,
    ] =
      useState(
        true
      )

    const [
      error,
      setError,
    ] =
      useState(
        ""
      )

    const mappableProperties =
      useMemo(
        () => {
          return properties.filter(
            (
              property
            ) => {
              const latitude =
                getLatitude(
                  property
                )

              const longitude =
                getLongitude(
                  property
                )

              return (
                typeof latitude ===
                  "number" &&
                typeof longitude === "number" && latitude !== 0 && longitude !== 0)
            }
          )
        },
        [
          properties,
        ]
      )

const [shouldLoadMap, setShouldLoadMap] = useState(false)

useEffect(() => {
  const element = mapElementRef.current
  if (!element) return

  if (typeof IntersectionObserver === "undefined") {
    const timer = window.setTimeout(
      () => setShouldLoadMap(true), 0
    )
    return () => window.clearTimeout(timer)
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoadMap(true)
        observer.disconnect()
      }
    },
    { rootMargin: "400px" }
  )

  observer.observe(element)

  return () => observer.disconnect()
}, [])
useEffect(() => {
  if (!shouldLoadMap) return

  let cancelled = false

  const initialize = async () => {
          try {
            setLoading(
              true
            )

            setError(
              ""
            )

            const google =
              await loadGoogleMaps()

            if (
              cancelled
            ) {
              return
            }

            if (
              !google.maps
                .importLibrary
            ) {
              throw new Error(
                "Google Maps library loader is unavailable."
              )
            }

            await google.maps.importLibrary(
              "maps"
            )

            if (
              cancelled
            ) {
              return
            }

            if (
              !mapElementRef.current
            ) {
              throw new Error(
                "Map container is unavailable."
              )
            }

            markerRefs.current.forEach(
              (
                marker
              ) => {
                marker.setMap(
                  null
                )
              }
            )

            markerRefs.current =
              []

            const firstProperty =
              mappableProperties[
                0
              ]

            const firstLatitude =
              firstProperty
                ? getLatitude(
                    firstProperty
                  )
                : undefined

            const firstLongitude =
              firstProperty
                ? getLongitude(
                    firstProperty
                  )
                : undefined

            const initialCenter =
              typeof firstLatitude ===
                "number" &&
              typeof firstLongitude ===
                "number"
                ? {
                    lat:
                      firstLatitude,

                    lng:
                      firstLongitude,
                  }
                : PAKISTAN_CENTER

            const map =
              new google.maps.Map(
                mapElementRef.current,
                {
                  center:
                    initialCenter,

                  zoom:
                    mappableProperties.length >
                    0
                      ? 11
                      : 5,

                  gestureHandling: "cooperative",

                  streetViewControl:
                    false,

                  fullscreenControl:
                    true,

                  mapTypeControl:
                    true,
                }
              )

            mapRef.current =
              map

            const infoWindow =
              new google.maps.InfoWindow()

            mappableProperties.forEach(
              (
                property
              ) => {
                const latitude =
                  getLatitude(
                    property
                  )

                const longitude =
                  getLongitude(
                    property
                  )

                if (
                  typeof latitude !==
                    "number" ||
                  typeof longitude !==
                    "number"
                ) {
                  return
                }

                const marker =
                  new google.maps.Marker(
                    {
                      map,

                      position: {
                        lat:
                          latitude,

                        lng:
                          longitude,
                      },

                      title:
                        property.title,
                    }
                  )

                markerRefs.current.push(
                  marker
                )

                marker.addListener?.(
                  "click",
                  () => {
                    const slug =
                      property.slug

                    const title =
                      escapeHtml(
                        property.title ||
                          "Property"
                      )

                    const location =
                      escapeHtml(
                        property.location ||
                          property.city ||
                          ""
                      )

                    const price =
                      getPropertyPrice(
                        property
                      )

                    const href =
                      slug
                        ? `/portal/properties/${encodeURIComponent(
                            slug
                          )}`
                        : "#"

                    infoWindow.setContent(
                      `
                        <div style="max-width:240px;padding:4px 2px;font-family:Arial,sans-serif;">
                          <div style="font-size:14px;font-weight:700;margin-bottom:4px;">
                            ${title}
                          </div>

                          ${
                            price
                              ? `<div style="font-size:13px;font-weight:600;margin-bottom:4px;">${price}</div>`
                              : ""
                          }

                          ${
                            location
                              ? `<div style="font-size:12px;color:#666;margin-bottom:8px;">${location}</div>`
                              : ""
                          }

                          ${
                            slug
                              ? `<a href="${href}" style="font-size:12px;font-weight:700;text-decoration:none;">View property</a>`
                              : ""
                          }
                        </div>
                      `
                    )

                    infoWindow.open(
                      {
                        map,

                        anchor:
                          marker,
                      }
                    )
                  }
                )
              }
            )

            setLoading(
              false
            )
          } catch (
            currentError
          ) {
            console.error(
              "Property results map failed:",
              currentError
            )

            if (
              cancelled
            ) {
              return
            }

            setLoading(
              false
            )

            setError(
              currentError instanceof
                Error
                ? currentError.message
                : "Unable to load the property map."
            )
          }
        }

      void initialize()

      return () => {
        cancelled =
          true

        markerRefs.current.forEach(
          (
            marker
          ) => {
            marker.setMap(
              null
            )
          }
        )

        markerRefs.current =
          []

        mapRef.current =
          null
      }
    }, [
      mappableProperties,
    shouldLoadMap,
    ])

    return (
      <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card">

        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">

          <div>
            <p className="font-semibold text-foreground">
              Property Map
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {
                mappableProperties.length
              }{" "}
              properties with map locations
            </p>
          </div>

          <MapPin className="size-5 shrink-0 text-gold" />

        </div>

        <div className="relative">

          <div
            ref={
              mapElementRef
            }
            className="h-[360px] w-full sm:h-[520px]"
          />

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-[1px]">
              <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium shadow-sm">
                <Loader2 className="size-4 animate-spin" />

                Loading map...
              </div>
            </div>
          )}

          {!loading &&
            error && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/85 p-5">
                <div className="max-w-md rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
                  <p className="text-sm font-medium text-destructive">
                    {
                      error
                    }
                  </p>
                </div>
              </div>
            )}

          {!loading &&
            !error &&
            mappableProperties.length ===
              0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/75 p-5">
                <div className="max-w-md text-center">

                  <MapPin className="mx-auto size-8 text-gold" />

                  <p className="mt-3 font-semibold text-foreground">
                    No map locations available
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    The current filtered properties do not have latitude and longitude saved yet.
                  </p>

                </div>
              </div>
            )}

        </div>

      </div>
    )
  }

export default PropertyResultsMap
