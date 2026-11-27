"use client"
import { propertySubtypes } from "@/lib/property-taxonomy"
import ContinueDraftDialog from "./ContinueDraftDialog";
import PropertyListingPreview from "./PropertyListingPreview";
import { MediaFileThumbnail, VideoLinkField } from "./MediaEnhancements";

import PropertyDescriptionAssistant from "./PropertyDescriptionAssistant";
import DynamicPropertyDetails from "./DynamicPropertyDetails";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react"

import {
  useRouter,
} from "next/navigation"

import {
  ArrowLeft,
  KeyRound,
  Tag,
  House,
  Building2,
  Layers3,
  Store,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  LocateFixed,
  MapPin,
  Upload,
  Video,
  X,
} from "lucide-react"

import {
  useAuthUser,
} from "@/hooks/use-auth-user"

import {
  deleteAllUserDrafts,
  deletePropertyDraft,
  getPropertyDraft,
  getUserDraft,
  savePropertyListing,
  type CreatePropertyValues,
  type FirebaseProperty,
} from "@/lib/firebase/properties"

import {
  Button,
} from "@/components/ui/button"

import {
  Input,
} from "@/components/ui/input"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const steps = [
  "Basic Information",
  "Property Details",
  "Description",
  "Upload Media",
  "Boost & Visibility",
]

// PLOT_VISITOR_COMPACT_UI_V1


const cities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Gujranwala",
  "Sialkot",
]

const PAKISTAN_CENTER = {
  lat: 30.3753,
  lng: 69.3451,
}

const initialValues:
  CreatePropertyValues = {
    title: "",
    propertyType: "House",
    propertySubtype: "House",
    purpose: "Sale",

    city: "Lahore",
    location: "",

    latitude: undefined,
    longitude: undefined,

    price: 0,

    size: 0,
    sizeUnit: "Marla",

    bedrooms: 0,
    bathrooms: 0,

    condition: "New",

    floor: "Ground",

    parkingCapacity:
      "1 Car",

    furnishing:
      "Unfurnished",

    description: "",

    contactNumber: "",

    featured: false,
  }

interface LatLngLike {
  lat: () => number
  lng: () => number
}

interface GoogleMapLike {
  setCenter: (value: { lat: number; lng: number }) => void
  setZoom: (value: number) => void
  addListener: (
    eventName: string,
    callback: (event: { latLng?: LatLngLike }) => void
  ) => { remove?: () => void }
}

interface ClassicMarkerLike {
  setPosition: (position: { lat: number; lng: number }) => void
  setMap: (map: GoogleMapLike | null) => void
}

interface GeocoderResultLike {
  formatted_address: string
}

interface GeocoderLike {
  geocode: (request: {
    location: { lat: number; lng: number }
  }) => Promise<{ results: GeocoderResultLike[] }>
}

interface NewPlaceLike {
  formattedAddress?: string
  location?: LatLngLike
  fetchFields: (options: {
    fields: string[]
  }) => Promise<void>
}

interface PlacePredictionLike {
  toPlace: () => NewPlaceLike
}

interface PlaceSelectEventLike extends Event {
  placePrediction?: PlacePredictionLike
}

interface PlaceAutocompleteElementLike
  extends HTMLElement {
  placeholder: string
  includedRegionCodes: string[]
  addEventListener: (
    type: "gmp-select",
    listener: (
      event: PlaceSelectEventLike
    ) => void
  ) => void
  removeEventListener: (
    type: "gmp-select",
    listener: (
      event: PlaceSelectEventLike
    ) => void
  ) => void
}

interface GoogleMapsApi {
  maps: {
    Map: new (
      element: HTMLElement,
      options: {
        center: { lat: number; lng: number }
        zoom: number
        gestureHandling?: string
        streetViewControl?: boolean
        fullscreenControl?: boolean
        mapTypeControl?: boolean
      }
    ) => GoogleMapLike

    Marker: new (options: {
      map: GoogleMapLike
      position: { lat: number; lng: number }
      title?: string
    }) => ClassicMarkerLike

    Geocoder: new () => GeocoderLike

    importLibrary?: (
      libraryName:
        | "maps"
        | "places"
        | "geocoding"
    ) => Promise<unknown>

    places?: {
      PlaceAutocompleteElement?: new () =>
        PlaceAutocompleteElementLike
    }
  }
}

interface MapsWindow extends Window {
  google?: GoogleMapsApi
  __plotVisitorMapsPromise?: Promise<GoogleMapsApi>
  __plotVisitorGoogleMapsReady?: () => void
  gm_authFailure?: () => void
}

const getMapsWindow = () =>
  window as unknown as MapsWindow

const loadGoogleMaps =
  (): Promise<GoogleMapsApi> => {
    const mapsWindow =
      getMapsWindow()

    if (
      mapsWindow.google?.maps
        ?.importLibrary
    ) {
      return Promise.resolve(
        mapsWindow.google
      )
    }

    if (
      mapsWindow
        .__plotVisitorMapsPromise
    ) {
      return mapsWindow
        .__plotVisitorMapsPromise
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
      .__plotVisitorMapsPromise =
      new Promise(
        (
          resolve,
          reject
        ) => {
          let settled =
            false

          const timeoutId =
            window.setTimeout(
              () => {
                fail(
                  new Error(
                    "Google Maps took too long to load. Refresh the page and try again."
                  )
                )
              },
              15000
            )

          const cleanup =
            () => {
              window.clearTimeout(
                timeoutId
              )
            }

          const fail =
            (
              error: Error
            ) => {
              if (
                settled
              ) {
                return
              }

              settled =
                true

              cleanup()

              mapsWindow
                .__plotVisitorMapsPromise =
                undefined

              reject(
                error
              )
            }

          const finishLoading =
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

                cleanup()

                resolve(
                  google
                )

                return
              }

              fail(
                new Error(
                  "Google Maps loaded, but its library loader is unavailable."
                )
              )
            }

          mapsWindow
            .__plotVisitorGoogleMapsReady =
            finishLoading

          mapsWindow
            .gm_authFailure =
            () => {
              fail(
                new Error(
                  "Google Maps rejected this API key for the current website. Check the browser console for the exact Google Maps authorization error."
                )
              )
            }

          const existingScript =
            document.getElementById(
              "plotvisitor-google-maps"
            ) as
              | HTMLScriptElement
              | null

          if (
            existingScript
          ) {
            if (
              mapsWindow.google
                ?.maps
                ?.importLibrary
            ) {
              finishLoading()
            }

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
            )}&v=weekly&loading=async&callback=__plotVisitorGoogleMapsReady`

          script.async = true

          script.addEventListener(
            "error",
            () =>
              fail(
                new Error(
                  "Google Maps script failed to load."
                )
              ),
            {
              once: true,
            }
          )

          document.head.appendChild(
            script
          )
        }
      )

    return mapsWindow
      .__plotVisitorMapsPromise
  }


const sanitizePhoneDigits = (
  value: string
) => {
  let digits =
    value.replace(
      /\D/g,
      ""
    )

  if (
    digits.startsWith(
      "92"
    )
  ) {
    digits =
      digits.slice(2)
  }

  if (
    digits.startsWith(
      "0"
    )
  ) {
    digits =
      digits.slice(1)
  }

  return digits.slice(
    0,
    10
  )
}

const getPhoneDigits = (
  value: string
) => {
  return sanitizePhoneDigits(
    value
  )
}

const isValidPakistanPhone = (
  value: string
) => {
  return /^\+923\d{9}$/.test(
    value
  )
}


function toCreatePropertyValues(
  property: FirebaseProperty
): CreatePropertyValues {
  const propertyType =
    property.propertyType === "Apartment" ||
    property.propertyType === "Plot" ||
    property.propertyType === "Commercial"
      ? property.propertyType
      : "House"

  const purpose =
    property.purpose === "Rent"
      ? "Rent"
      : "Sale"

  const sizeUnit =
    property.sizeUnit === "Square Feet" ||
    property.sizeUnit === "Kanal"
      ? property.sizeUnit
      : "Marla"

  const condition =
    property.condition === "Used"
      ? "Used"
      : "New"

  const furnishing =
    property.furnishing === "Furnished" ||
    property.furnishing === "Semi Furnished"
      ? property.furnishing
      : "Unfurnished"

  return {
    title:
      property.title || "",    propertyType,
    propertySubtype:
      typeof property.propertySubtype === "string"
        ? property.propertySubtype
        : "",
    purpose,

    city:
      property.city || "Lahore",

    location:
      property.location || "",

    latitude:
      typeof property.latitude === "number"
        ? property.latitude
        : property.coordinates?.lat,

    longitude:
      typeof property.longitude === "number"
        ? property.longitude
        : property.coordinates?.lng,

    price:
      typeof property.price === "number"
        ? property.price
        : 0,

    size:
      typeof property.size === "number"
        ? property.size
        : 0,

    sizeUnit,

    bedrooms:
      typeof property.bedrooms === "number"
        ? property.bedrooms
        : 0,

    bathrooms:
      typeof property.bathrooms === "number"
        ? property.bathrooms
        : 0,

    condition,

    floor:
      property.floor || "Ground",

    parkingCapacity:
      property.parkingCapacity ||
      property.parking ||
      "1 Car",

    furnishing,

    description:
      property.description || "",

    contactNumber:
      property.contactNumber || "",

    featured:
      property.featured === true,
  }
}

const AddPropertyClient =
  () => {
    const router =
      useRouter()

    const {
      user,
      loading:
        authLoading,
    } = useAuthUser()

    const [
      step,
      setStep,
    ] = useState(0)

    const [
      values,
      setValues,
    ] =
      useState<CreatePropertyValues>(
        initialValues
      )

    const [
      images,
      setImages,
    ] =
      useState<File[]>(
        []
      )

    const [
      video,
      setVideo,
    ] =
      useState<File | null>(
        null
      )

    const [
      draftId,
      setDraftId,
    ] =
      useState<string | null>(
        null
      )

    const [
      existingImageUrls,
      setExistingImageUrls,
    ] =
      useState<string[]>(
        []
      )

    const [
      existingVideoUrl,
      setExistingVideoUrl,
    ] =
      useState("")

    const [
      resumeDraft,
      setResumeDraft,
    ] =
      useState<FirebaseProperty | null>(
        null
      )

    const [
      draftInitializing,
      setDraftInitializing,
    ] =
      useState(false)

    const [
      draftModalProcessing,
      setDraftModalProcessing,
    ] =
      useState(false)

    const draftCheckUserRef =
      useRef<string | null>(
        null
      )

    const [
      errorMessage,
      setErrorMessage,
    ] = useState("")

    const [
      locationMessage,
      setLocationMessage,
    ] = useState("")

    const [
      mapsLoading,
      setMapsLoading,
    ] = useState(true)

    const [
      mapsError,
      setMapsError,
    ] = useState("")

    const [
      processingMode,
      setProcessingMode,
    ] = useState<
      | "draft"
      | "submit"
      | null
    >(null)

    const mapElementRef =
      useRef<HTMLDivElement>(
        null
      )

    const autocompleteContainerRef =
      useRef<HTMLDivElement>(
        null
      )

    const mapRef =
      useRef<GoogleMapLike | null>(
        null
      )

    const markerRef =
      useRef<ClassicMarkerLike | null>(
        null
      )

    const geocoderRef =
      useRef<GeocoderLike | null>(
        null
      )


        const [autoSaveStatus, setAutoSaveStatus] =
      useState<"loading" | "saving" | "saved" | "error">("loading")

    const [autoSaveReady, setAutoSaveReady] = useState(false)

        // PLOT_VISITOR_CONTINUE_DRAFT_V1
    const [showContinueDraft, setShowContinueDraft] = useState(false);

    /* PLOT_VISITOR_PROPERTY_DRAFT_REENTRY_V2 */
const [pendingLocalDraft, setPendingLocalDraft] = useState<{
      values: Partial<CreatePropertyValues>;
      step?: number;
    } | null>(null);
    const localDraftKey = "plotvisitor-add-property-preview-v1"

    useEffect(() => {
      const detectionTimer = window.setTimeout(() => {
      if (
        
        authLoading ||
        draftInitializing ||
        autoSaveReady ||
        showContinueDraft
      ) return;

      try {
        const stored = localStorage.getItem(localDraftKey);

        if (stored) {
          const parsed: unknown = JSON.parse(stored);

          if (parsed && typeof parsed === "object") {
            const draft = parsed as {
              values?: Partial<CreatePropertyValues>;
              step?: number;
            };

            const saved = draft.values;

            const hasContent = Boolean(
              saved &&
              typeof saved === "object" &&
              (
                (typeof saved.title === "string" &&
                  saved.title.trim().length > 0) ||
                (typeof saved.description === "string" &&
                  saved.description.trim().length > 0) ||
                (typeof saved.propertySubtype === "string" &&
                  saved.propertySubtype !== "House") ||
                (typeof saved.city === "string" &&
                  saved.city !== "Lahore") ||
                (typeof saved.location === "string" && saved.location.trim().length > 0) ||
                (typeof saved.price === "number" && saved.price > 0) ||
                (typeof saved.size === "number" && saved.size > 0) ||
                (typeof draft.step === "number" && draft.step > 0)
              )
            );

            if (hasContent && saved) {
              setPendingLocalDraft({
                values: saved,
                step: draft.step
              });

              setShowContinueDraft(true);
              setAutoSaveStatus("loading");
              return;
            }
          }
        }

        setAutoSaveStatus("saved");
      } catch (error) {
        console.error("Draft detection failed:", error);
        setAutoSaveStatus("error");
      }

      setAutoSaveReady(true);
      }, 0)
      return () => window.clearTimeout(detectionTimer)
    }, [
      user,
      authLoading,
      draftInitializing,
      autoSaveReady,
      showContinueDraft
    ])

    useEffect(() => {
      if (
        
        !autoSaveReady
      ) return

      const statusTimer = window.setTimeout(() => setAutoSaveStatus("saving"), 0)

      const timer = window.setTimeout(() => {
        try {
          localStorage.setItem(
            localDraftKey,
            JSON.stringify({ values, step })
          )
          setAutoSaveStatus("saved")
        } catch (error) {
          console.error("Auto-save failed:", error)
          setAutoSaveStatus("error")
        }
      }, 500)

      return () => {
        window.clearTimeout(statusTimer)
        window.clearTimeout(timer)
      }
    }, [values, step, user, autoSaveReady])
    const updateValue = <
        K extends keyof CreatePropertyValues,
      >(
        key: K,
        value:
          CreatePropertyValues[K]
      ) => {
        setValues(
          (
            current
          ) => ({
            ...current,
            [key]:
              value,
          })
        )
      }

    const applyDraftToForm =
      useCallback(
        (
          property:
            FirebaseProperty
        ) => {
          setValues(
            toCreatePropertyValues(
              property
            )
          )

          setDraftId(
            property.id
          )

          setExistingImageUrls(
            property.images?.length
              ? property.images
              : property.imageUrls ?? []
          )

          setExistingVideoUrl(
            property.videoUrl || ""
          )

          setImages(
            []
          )

          setVideo(
            null
          )

          setStep(
            0
          )

          setErrorMessage(
            ""
          )

          setLocationMessage(
            ""
          )
        },
        []
      )

    useEffect(() => {
      if (
        authLoading ||
        !user
      ) {
        return
      }

      if (
        draftCheckUserRef.current ===
        user.uid
      ) {
        return
      }

      draftCheckUserRef.current =
        user.uid

      let cancelled =
        false

      const initializeDraft =
        async () => {
          try {
            setDraftInitializing(
              true
            )

            const searchParams =
              new URLSearchParams(
                window.location.search
              )

            const requestedDraftId =
              searchParams.get(
                "draft"
              )

            if (
              requestedDraftId
            ) {
              const requestedDraft =
                await getPropertyDraft(
                  user.uid,
                  requestedDraftId
                )

              if (
                cancelled
              ) {
                return
              }

              if (
                !requestedDraft
              ) {
                setErrorMessage(
                  "This draft could not be found."
                )

                return
              }

              applyDraftToForm(
                requestedDraft
              )

              return
            }

            const existingDraft =
              await getUserDraft(
                user.uid
              )

            if (
              cancelled
            ) {
              return
            }

            if (
              existingDraft
            ) {
              setResumeDraft(
                existingDraft
              )
            }
          } catch (error) {
            console.error(
              "Failed to check saved draft:",
              error
            )

            if (
              !cancelled
            ) {
              setErrorMessage(
                "Unable to check your saved property draft."
              )
            }
          } finally {
            if (
              !cancelled
            ) {
              setDraftInitializing(
                false
              )
            }
          }
        }

      void initializeDraft()

      return () => {
        cancelled =
          true
      }
    }, [
      authLoading,
      user,
      applyDraftToForm,
    ])

    const continueSavedDraft =
      () => {
        if (
          !resumeDraft
        ) {
          return
        }

        applyDraftToForm(
          resumeDraft
        )

        setResumeDraft(
          null
        )
      }

    const discardSavedDraft =
      async () => {
        if (
          !user ||
          !resumeDraft
        ) {
          return
        }

        try {
          setDraftModalProcessing(
            true
          )

          await deleteAllUserDrafts(
            user.uid
          )

          setResumeDraft(
            null
          )

          setDraftId(
            null
          )

          setExistingImageUrls(
            []
          )

          setExistingVideoUrl(
            ""
          )

          setValues(
            initialValues
          )

          setImages(
            []
          )

          setVideo(
            null
          )

          setStep(
            0
          )

          window.history.replaceState(
            null,
            "",
            "/portal/account/my-listings/add"
          )
        } catch (error) {
          console.error(
            "Failed to discard draft:",
            error
          )

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Unable to discard the saved draft."
          )
        } finally {
          setDraftModalProcessing(
            false
          )
        }
      }

    const setMapLocation =
      useCallback(
        (
          latitude: number,
          longitude: number
        ) => {
          const position = {
            lat: latitude,
            lng: longitude,
          }

          if (
            mapRef.current
          ) {
            mapRef.current.setCenter(
              position
            )

            mapRef.current.setZoom(
              16
            )
          }

          if (
            markerRef.current
          ) {
            markerRef.current.setPosition(
              position
            )

            return
          }

          const Marker =
            getMapsWindow().google?.maps.Marker

          if (
            mapRef.current &&
            Marker
          ) {
            markerRef.current =
              new Marker({
                map:
                  mapRef.current,

                position,

                title:
                  "Selected property location",
              })
          }
        },
        []
      )

    const reverseGeocode =
      useCallback(
        async (
          latitude: number,
          longitude: number
        ) => {
          if (
            !geocoderRef.current
          ) {
            throw new Error(
              "Google Geocoder is not ready."
            )
          }

          const response =
            await geocoderRef.current.geocode(
              {
                location: {
                  lat:
                    latitude,
                  lng:
                    longitude,
                },
              }
            )

          const firstResult =
            response.results[
              0
            ]

          if (
            !firstResult
          ) {
            throw new Error(
              "No address was found for this location."
            )
          }

          return firstResult
            .formatted_address
        },
        []
      )

    const applySelectedLocation =
      useCallback(
        async ({
          latitude,
          longitude,
          address,
        }: {
          latitude: number
          longitude: number
          address?: string
        }) => {
          if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
          ) {
            setLocationMessage(
              "Invalid coordinates. Please select another location."
            )
            return
          }

          const selectedAddress = address?.trim() || ""

          // Save valid coordinates before address lookup.
          setValues((current) => ({
            ...current,
            location: selectedAddress,
            latitude,
            longitude,
          }))

          setMapLocation(latitude, longitude)

          setLocationMessage(
            "Updating property location..."
          )

          try {
            const finalAddress =
              selectedAddress ||
              (await reverseGeocode(latitude, longitude))

            if (!finalAddress?.trim()) {
              throw new Error("Address unavailable")
            }

            // Ignore an outdated geocoding response.
            setValues((current) =>
              current.latitude === latitude &&
              current.longitude === longitude
                ? {
                    ...current,
                    location: finalAddress,
                  }
                : current
            )

            setLocationMessage(
              "Property location selected successfully."
            )

            setErrorMessage("")
          } catch (error) {
            console.error(
              "Location address lookup failed:",
              error
            )

            setLocationMessage(
              "Coordinates selected, but the address could not be found. Please enter the address manually."
            )
          }
        },
        [
          reverseGeocode,
          setMapLocation,
        ]
      )
    useEffect(() => {
      if (
        step !== 0 ||
        authLoading ||
        draftInitializing ||
        (!user && process.env.NODE_ENV !== "development")
      ) {
        return
      }

      let cancelled =
        false

      let mapClickListener:
        | {
            remove?: () => void
          }
        | undefined

      let placeAutocomplete:
        | PlaceAutocompleteElementLike
        | undefined

      let placeSelectHandler:
        | ((
            event:
              PlaceSelectEventLike
          ) => void)
        | undefined

      const initializeMaps =
        async () => {
          try {
            setMapsLoading(
              true
            )

            setMapsError(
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

            await google.maps.importLibrary(
              "places"
            )

            await google.maps.importLibrary(
              "geocoding"
            )

            if (
              cancelled
            ) {
              return
            }

            if (
              !mapElementRef.current ||
              !autocompleteContainerRef.current
            ) {
              throw new Error(
                "Google Maps containers are not ready. Please refresh the page."
              )
            }

            const PlaceAutocompleteElement =
              google.maps.places
                ?.PlaceAutocompleteElement

            if (
              !PlaceAutocompleteElement
            ) {
              throw new Error(
                "Google Places (New) autocomplete is unavailable for this API key."
              )
            }

            geocoderRef.current =
              new google.maps.Geocoder()

            const initialCenter =
              typeof values.latitude ===
                "number" &&
              typeof values.longitude ===
                "number"
                ? {
                    lat:
                      values.latitude,
                    lng:
                      values.longitude,
                  }
                : PAKISTAN_CENTER

            const map =
              new google.maps.Map(
                mapElementRef.current,
                {
                  center:
                    initialCenter,

                  zoom:
                    typeof values.latitude ===
                      "number"
                      ? 16
                      : 5,

                  gestureHandling:
                    "greedy",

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

            if (
              typeof values.latitude ===
                "number" &&
              typeof values.longitude ===
                "number"
            ) {
              markerRef.current =
                new google.maps.Marker(
                  {
                    map,

                    position: {
                      lat:
                        values.latitude,

                      lng:
                        values.longitude,
                    },

                    title:
                      "Selected property location",
                  }
                )
            }

            mapClickListener =
              map.addListener(
                "click",
                (
                  event
                ) => {
                  if (
                    !event.latLng
                  ) {
                    return
                  }

                  const latitude =
                    event.latLng.lat()

                  const longitude =
                    event.latLng.lng()

                  void applySelectedLocation(
                    {
                      latitude,
                      longitude,
                    }
                  )
                }
              )

            placeAutocomplete =
              new PlaceAutocompleteElement()

            placeAutocomplete.placeholder =
              "Search property location on Google Maps"

            placeAutocomplete.includedRegionCodes =
              [
                "pk",
              ]

            placeAutocomplete.style.width =
              "100%"

            placeAutocomplete.style.display =
              "block"

            autocompleteContainerRef.current.replaceChildren(
              placeAutocomplete
            )

            placeSelectHandler =
              (
                event
              ) => {
                void (
                  async () => {
                    try {
                      const prediction =
                        event.placePrediction

                      if (
                        !prediction
                      ) {
                        setLocationMessage(
                          "Google could not read the selected place."
                        )

                        return
                      }

                      const place =
                        prediction.toPlace()

                      await place.fetchFields(
                        {
                          fields: [
                            "formattedAddress",
                            "location",
                          ],
                        }
                      )

                      const location =
                        place.location

                      if (
                        !location
                      ) {
                        setLocationMessage(
                          "Google could not find coordinates for this place."
                        )

                        return
                      }

                      const latitude =
                        location.lat()

                      const longitude =
                        location.lng()

                      await applySelectedLocation(
                        {
                          latitude,
                          longitude,

                          address:
                            place.formattedAddress,
                        }
                      )
                    } catch (error) {
                      console.error(
                        "Google place selection failed:",
                        error
                      )

                      setLocationMessage(
                        "Unable to use the selected Google place."
                      )
                    }
                  }
                )()
              }

            placeAutocomplete.addEventListener(
              "gmp-select",
              placeSelectHandler
            )

            setMapsLoading(
              false
            )
          } catch (error) {
            console.error(
              "Google Maps initialization failed:",
              error
            )

            if (
              cancelled
            ) {
              return
            }

            setMapsLoading(
              false
            )

            setMapsError(
              error instanceof Error
                ? error.message
                : "Google Maps could not be loaded."
            )
          }
        }

      void initializeMaps()

      return () => {
        cancelled =
          true

        mapClickListener?.remove?.()

        if (
          placeAutocomplete &&
          placeSelectHandler
        ) {
          placeAutocomplete.removeEventListener(
            "gmp-select",
            placeSelectHandler
          )
        }

        autocompleteContainerRef.current?.replaceChildren()

        if (
          markerRef.current
        ) {
          markerRef.current.setMap(
            null
          )

          markerRef.current =
            null
        }

        mapRef.current =
          null
      }
    }, [
      step,
      applySelectedLocation,
      authLoading,
      draftInitializing,
      user,
    ])

    const validateStep = (
      targetStep: number
    ) => {
    if (
      targetStep === 0 &&
      (
        !values.propertySubtype ||
        !propertySubtypes[values.propertyType].includes(
          values.propertySubtype
        )
      )
    ) {
      return "Please select a property subtype.";
    }

      if (
        targetStep ===
        0
      ) {
        if (
          values.title
            .trim()
            .length < 3
        ) {
          return "Please enter a property title."
        }

        if (
          !values.propertyType
        ) {
          return "Please select a property type."
        }

        if (
          !values.purpose
        ) {
          return "Please select Sale or Rent."
        }

        if (
          !values.city.trim()
        ) {
          return "Please select a city."
        }

        if (
          !values.location.trim() ||
          typeof values.latitude !==
            "number" ||
          typeof values.longitude !==
            "number"
        ) {
          return "Please select the property location from Google Maps."
        }
      }

      if (
        targetStep ===
        1
      ) {
        if (
          !values.price ||
          values.price <= 0
        ) {
          return "Please enter a valid property price."
        }

        if (
          !values.size ||
          values.size <= 0
        ) {
          return "Please enter a valid property size."
        }
      }

      if (
        targetStep ===
        2
      ) {
        if (
          values.description
            .trim()
            .length < 10
        ) {
          return "Please enter a property description."
        }

        if (
          values.description
            .length > 500
        ) {
          return "Description cannot exceed 500 characters."
        }

        if (
          !isValidPakistanPhone(
            values.contactNumber
          )
        ) {
          return "Enter a valid Pakistan mobile number, for example 3001234567."
        }
      }

      if (
        targetStep ===
          3 &&
        images.length +
          existingImageUrls.length ===
          0
      ) {
        return "Please upload at least one property image."
      }

      return ""
    }

    const navigateToStep = (targetStep: number) => {
  if (isProcessing) return

  if (targetStep < 0 || targetStep >= steps.length) return

  // Moving backward is always allowed.
  if (targetStep <= step) {
    setErrorMessage("")
    setStep(targetStep)
    return
  }

  // Do not skip ahead multiple steps.
  if (targetStep !== step + 1) {
    setErrorMessage("Please complete each step in order.")
    return
  }

  // Validate required fields before moving forward.
  const validationError = validateStep(step)

  if (validationError) {
    setErrorMessage(validationError)
    return
  }

  setErrorMessage("")
  setStep(targetStep)
}

const nextStep = () => {
  navigateToStep(step + 1)
}
    // PLOT_VISITOR_STEP_SCROLL_FIX
    useEffect(() => {
      const navigation = document.querySelector(
        '[aria-label="Property listing steps"]'
      )

      navigation?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })

      console.info(
        "Plot Visitor active listing step:",
        step + 1
      )
    }, [step])




    const previousStep =
      () => {
        setErrorMessage(
          ""
        )

        setStep(
          (
            current
          ) =>
            Math.max(
              current - 1,
              0
            )
        )
      }

    const handleImages =
      (
        event:
          ChangeEvent<HTMLInputElement>
      ) => {
        const selected =
          Array.from(
            event.target
              .files ?? []
          )

        const imageFiles =
          selected.filter(
            (
              file
            ) =>
              file.type.startsWith(
                "image/"
              )
          )

        const combined =
          [
            ...images,
            ...imageFiles,
          ].slice(
            0,
            Math.max(
              10 -
                existingImageUrls.length,
              0
            )
          )

        setImages(
          combined
        )

        setErrorMessage(
          ""
        )

        event.target.value =
          ""
      }

    const removeImage = (
      index: number
    ) => {
      setImages(
        (
          current
        ) =>
          current.filter(
            (
              _,
              imageIndex
            ) =>
              imageIndex !==
              index
          )
      )
    }

    const handleVideo =
      (
        event:
          ChangeEvent<HTMLInputElement>
      ) => {
        const selectedVideo =
          event.target
            .files?.[0]

        if (
          !selectedVideo
        ) {
          return
        }

        if (
          !selectedVideo.type.startsWith(
            "video/"
          )
        ) {
          setErrorMessage(
            "Please select a valid video file."
          )

          return
        }

        if (
          selectedVideo.size >
          50 *
            1024 *
            1024
        ) {
          setErrorMessage(
            "Property video cannot be larger than 50 MB."
          )

          event.target.value =
            ""

          return
        }

        setVideo(
          selectedVideo
        )

        setErrorMessage(
          ""
        )
      }

    const getCurrentLocation =
      () => {
        setLocationMessage(
          ""
        )

        if (
          !navigator
            .geolocation
        ) {
          setLocationMessage(
            "Location services are not supported by this browser."
          )

          return
        }

        setLocationMessage(
          "Getting your current location..."
        )

        navigator.geolocation.getCurrentPosition(
          (
            position
          ) => {
            void applySelectedLocation(
              {
                latitude:
                  position
                    .coords
                    .latitude,

                longitude:
                  position
                    .coords
                    .longitude,
              }
            )
          },

          (
            error
          ) => {
            if (error.code === 1) {
  console.warn("Location permission denied. Users can select a location manually.")
} else {
  console.error("Current location failed:", error)
}

            setLocationMessage(
              "Unable to access your current location. Please allow location permission or select a place from the map."
            )
          },

          {
            enableHighAccuracy:
              true,

            timeout:
              15000,

            maximumAge:
              0,
          }
        )
      }

    const saveListing =
      async (
        mode:
          | "draft"
          | "submit"
      ) => {
        if (!user) {
          setErrorMessage(
            "Please log in to add a property."
          )

          return
        }

        if (
          mode ===
          "submit"
        ) {
          for (
            let index =
              0;
            index <
            steps.length -
              1;
            index += 1
          ) {
            const validationError =
              validateStep(
                index
              )

            if (
              validationError
            ) {
              setStep(
                index
              )

              setErrorMessage(
                validationError
              )

              return
            }
          }
        }

        try {
          setProcessingMode(
            mode
          )

          setErrorMessage(
            ""
          )

          const saved =
            await savePropertyListing(
              {
                ownerId:
                  user.uid,

                values,

                images,

                video,

                mode,

                draftId:
                  draftId ??
                  undefined,

                existingImageUrls,

                existingVideoUrl,
              }
            )

          if (
            mode ===
            "draft"
          ) {
            setDraftId(
              saved.id
            )

            setExistingImageUrls(
              saved.imageUrls
            )

            setExistingVideoUrl(
              saved.videoUrl
            )
          }

          router.push(
            "/portal/account/my-listings"
          )

          router.refresh()
        } catch (error) {
          console.error(
            "Failed to save property:",
            error
          )

          const message =
            error instanceof
            Error
              ? error.message
              : "Unable to save the property."

          setErrorMessage(
            message
          )
        } finally {
          setProcessingMode(
            null
          )
        }
      }

    if (
      authLoading ||
      draftInitializing
    ) {
      return (
        <div className="flex min-h-72 items-center justify-center">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>
      )
    }

    if (!user && process.env.NODE_ENV !== "development") {
      return (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-xl font-semibold">
            Login required
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Please login
            before adding a
            property.
          </p>

          <Button
            className="mt-5"
            onClick={() =>
              router.push(
                "/auth"
              )
            }
          >
            Log In
          </Button>
        </div>
      )
    }

    const isProcessing =
      processingMode !==
      null

    const phoneDigits =
      getPhoneDigits(
        values.contactNumber
      )

    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 pb-8">

        {resumeDraft && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="resume-draft-title"
              className="w-full max-w-md rounded-3xl border border-border bg-background p-6 shadow-2xl"
            >
              <h2
                id="resume-draft-title"
                className="text-2xl font-bold text-foreground"
              >
                Resume draft?
              </h2>

              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                You have a saved property draft. Continue editing it or discard it and start a new property.
              </p>

              <p className="mt-3 rounded-xl bg-muted px-3 py-2 text-sm font-medium text-foreground">
                {resumeDraft.title ||
                  "Untitled property"}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    draftModalProcessing
                  }
                  onClick={() =>
                    void discardSavedDraft()
                  }
                >
                  {draftModalProcessing && (
                    <Loader2 className="size-4 animate-spin" />
                  )}

                  Discard
                </Button>

                <Button
                  type="button"
                  disabled={
                    draftModalProcessing
                  }
                  onClick={
                    continueSavedDraft
                  }
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* HEADER */}

        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Back to My Listings"
            onClick={() =>
              router.push(
                "/portal/account/my-listings"
              )
            }
            className="flex size-10 items-center justify-center rounded-full border border-border bg-card transition hover:bg-muted"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">
              {draftId
                ? "Edit Draft"
                : "Add Property"}
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              {draftId
                ? "Continue editing your saved property draft."
                : "Add complete property information to submit your listing."}
            </p>
          </div>
        </div>

        {/* STEPS */}

        <section className="scroll-mt-8 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm md:px-7 md:py-5">
          <div
  className="grid grid-cols-5 gap-2 [&>*]:cursor-pointer"
  role="navigation"
  aria-label="Property listing steps"
  tabIndex={0}
  onClick={(event) => {
    if (isProcessing) return
    const index = Array.from(event.currentTarget.children)
      .findIndex(child => child.contains(event.target as Node))
    if (index >= 0 && index < steps.length) {
      navigateToStep(index)
    }
  }}
  onKeyDown={(event) => {
    if (isProcessing || !/^[1-5]$/.test(event.key)) return
    navigateToStep(Number(event.key) - 1)
  }}
>
            {steps.map(
              (
                label,
                index
              ) => {
                const completed =
                  index <
                  step

                const active =
                  index ===
                  step

                return (
                  <div
                    key={
                      label
                    }
                    className="flex min-w-0 flex-col items-center gap-2 text-center"
                  >
                    <div
                      className={`flex size-9 items-center justify-center rounded-full border text-sm font-semibold transition ${
                        completed
                          ? "border-primary bg-primary text-primary-foreground"
                          : active
                            ? "border-gold bg-gold text-primary"
                            : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {completed ? (
                        <Check className="size-4" />
                      ) : (
                        index +
                        1
                      )}
                    </div>

                    <span className="hidden text-xs font-medium text-muted-foreground sm:block">
                      {
                        label
                      }
                    </span>
                  </div>
                )
              }
            )}
          </div>

          <div className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-gold transition-all duration-300"
              style={{
                width: `${
                  ((step +
                    1) /
                    steps.length) *
                  100
                }%`,
              }}
            />
          </div>
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {
              errorMessage
            }
          </div>
        )}

        {/* FORM CONTENT */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-7">

          {/* STEP 1 */}

          {step === 0 && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-[#112B4D]">Basic Information</h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Tell buyers
                  what type of
                  property you
                  are listing.
                </p>
              </div>

              <FieldLabel
                title="Property Title"
                required
              >
                <Input
                  value={
                    values.title
                  }
                  onChange={(
                    event
                  ) =>
                    updateValue(
                      "title",
                      event
                        .target
                        .value
                    )
                  }
                  placeholder="e.g. 5 Marla House in DHA Lahore"
                  maxLength={
                    100
                  }
                />
              </FieldLabel>


              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#142B49]">
                  Property Type <span className="text-red-500">*</span>
                </p>

                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
                  {([
                    { name: "House", icon: House },
                    { name: "Apartment", icon: Building2 },
                    { name: "Plot", icon: Layers3 },
                    { name: "Commercial", icon: Store },
                  ] as const).map(({ name, icon: Icon }) => {
                    const selected = values.propertyType === name;

                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setValues(current => ({
                            ...current,
                            propertyType: name,
                            propertySubtype: "",
                          }))
                        }
                        className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold shadow-sm transition ${selected
                          ? "border-[#B58A2A] bg-[#FBF6EA] text-[#183253]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-[#B58A2A]"}`}
                      >
                        <Icon className={`size-5 shrink-0 ${selected ? "text-[#B58A2A]" : "text-[#344B68]"}`} strokeWidth={1.9} />
                        {name}
                        {selected && (
                          <Check className="ml-auto size-4 shrink-0 rounded-full bg-[#B58A2A] p-0.5 text-white" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-200 bg-[#FCFCFD] p-3.5">
                  <p className="mb-3 text-sm font-semibold text-[#142B49]">
                    {values.propertyType} Subtype
                    <span className="text-red-500"> *</span>
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {propertySubtypes[values.propertyType]
                      
                      .map(type => (
                        <button
                          key={type}
                          type="button"
                          aria-pressed={values.propertySubtype === type}
                          onClick={() =>
                            setValues(current => ({
  ...current,
  propertySubtype: type,
  purpose:
    type === "Rental Apartment Room"
      ? "Rent"
      : current.purpose,
}))
                          }
                          className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${values.propertySubtype === type
                            ? "border-[#B58A2A] bg-[#FBF4E6] text-[#172E4F]"
                            : "border-slate-200 bg-white text-slate-600 hover:border-[#B58A2A]"}`}
                        >
                          {type}
                        </button>
                      ))}
                  </div>
                </div>
              </div>


              <div>
                <p className="mb-3 text-sm font-semibold">
                  Listing
                  Purpose *
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {(values.propertyType === "Apartment" &&
                    values.propertySubtype === "Rental Apartment Room"
                      ? ["Rent"]
                      : ["Sale", "Rent"]
                  ).map(
                    (
                      purpose
                    ) => (
                      <button
  key={purpose}
  type="button"
  aria-pressed={values.purpose === purpose}
  onClick={() =>
    setValues(current => ({
      ...current,
      purpose: purpose as CreatePropertyValues["purpose"],
      propertySubtype:
        purpose === "Sale" &&
        current.propertySubtype === "Rental Apartment Room"
          ? ""
          : current.propertySubtype,
    }))
  }
  className={`flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
    values.purpose === purpose
      ? "border-[#B58A2A] bg-[#FBF4E6] text-[#142B49] shadow-sm"
      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-[#B58A2A] hover:bg-white"
  }`}
>
  {purpose === "Sale" ? (
    <Tag
      className="size-5 text-[#B58A2A]"
      strokeWidth={1.9}
    />
  ) : (
    <KeyRound
      className="size-5 text-[#B58A2A]"
      strokeWidth={1.9}
    />
  )}

  <span>For {purpose}</span>

  {values.purpose === purpose && (
    <Check className="size-4 text-[#B58A2A]" />
  )}
</button>
                    )
                  )}
                </div>
              </div>

              <FieldLabel
                title="City"
                required
              >
                <Select
                  value={
                    values.city
                  }
                  onValueChange={(
                    city
                  ) => {
                    if (!city) {
                      return
                    }

                    updateValue(
                      "city",
                      city
                    )
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {cities.map(
                      (
                        city
                      ) => (
                        <SelectItem
                          key={
                            city
                          }
                          value={
                            city
                          }
                        >
                          {
                            city
                          }
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </FieldLabel>

              {/* GOOGLE LOCATION */}

              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Property
                    Location{" "}
                    <span className="text-destructive">
                      *
                    </span>
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Search a
                    location
                    below, use
                    your current
                    location, or
                    click
                    directly on
                    the map.
                  </p>
                </div>

                <div className="relative">
                  <div
                    ref={
                      autocompleteContainerRef
                    }
                    className={
                      mapsLoading ||
                      Boolean(
                        mapsError
                      )
                        ? "hidden"
                        : "w-full"
                    }
                  />

                  {mapsLoading && (
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-gold" />

                      <input
                        type="text"
                        disabled
                        placeholder="Loading Google location search..."
                        className="h-10 w-full rounded-md border border-input bg-background pr-10 pl-9 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <Loader2 className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                    </div>
                  )}

                  {!mapsLoading &&
                    mapsError && (
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-gold" />

                        <input
                          type="text"
                          disabled
                          placeholder="Google location search is unavailable"
                          className="h-10 w-full rounded-md border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
                        />
                      </div>
                    )}
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gold" />

                  <Input
                    value={
                      values.location
                    }
                    readOnly
                    placeholder="Selected Google Maps address will appear here"
                    className="pl-9"
                  />
                </div>

                {mapsError && (
                  <p className="text-sm text-destructive">
                    {
                      mapsError
                    }
                  </p>
                )}
              </div>

              {/* MAP */}

              <div className="overflow-hidden rounded-2xl border border-border bg-muted/20">
                <div
                  ref={
                    mapElementRef
                  }
                  className="h-[205px] w-full md:h-[235px]"
                />

                <div className="flex flex-col justify-between gap-3 border-t border-border bg-background p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Select
                      property
                      location
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Click
                      anywhere
                      on Google
                      Maps to
                      place the
                      property
                      marker.
                    </p>

                    {typeof values.latitude ===
                      "number" &&
                      typeof values.longitude ===
                        "number" && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Lat:{" "}
                        {values.latitude.toFixed(
                          6
                        )}
                        {" Ãƒâ€šÃ‚Â· "}
                        Lng:{" "}
                        {values.longitude.toFixed(
                          6
                        )}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={
                      mapsLoading ||
                      Boolean(
                        mapsError
                      )
                    }
                    onClick={
                      getCurrentLocation
                    }
                  >
                    <LocateFixed className="size-4" />

                    Use Current
                    Location
                  </Button>
                </div>

                {locationMessage && (
                  <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
                    {
                      locationMessage
                    }
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 1 && (
            <DynamicPropertyDetails
              values={values}
              onChange={setValues}
            />
          )}

          {/* STEP 3 */}

          {step === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="text-xl font-bold">
                  Description
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Add useful
                  property
                  information
                  for buyers or
                  tenants.
                </p>
              </div>

              <PropertyDescriptionAssistant
                values={values}
                onChange={setValues}
              />

              <FieldLabel
                title="Property Description"
                required
              >
                <textarea
                  value={
                    values.description
                  }
                  onChange={(
                    event
                  ) =>
                    updateValue(
                      "description",
                      event
                        .target
                        .value
                        .slice(
                          0,
                          500
                        )
                    )
                  }
                  placeholder="Describe the property, nearby facilities, access roads and other important details..."
                  rows={8}
                  maxLength={
                    500
                  }
                  className="flex w-full resize-none rounded-md border border-input bg-transparent px-3 py-3 text-sm shadow-xs outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                />

                <p className="mt-1 text-right text-xs text-muted-foreground">
                  {
                    values.description
                      .length
                  }
                  /500
                </p>
              </FieldLabel>

              {/* CONTACT NUMBER */}

              <FieldLabel
                title="Contact Number"
                required
              >
                <div className="flex overflow-hidden rounded-md border border-input bg-background focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                  <div className="flex items-center border-r border-input bg-muted/40 px-4 text-sm font-medium text-foreground">
                    +92
                  </div>

                  <input
                    type="tel"
                    inputMode="numeric"
                    value={
                      phoneDigits
                    }
                    maxLength={
                      10
                    }
                    onChange={(
                      event
                    ) => {
                      const digits =
                        sanitizePhoneDigits(
                          event
                            .target
                            .value
                        )

                      updateValue(
                        "contactNumber",
                        digits.length >
                          0
                          ? `+92${digits}`
                          : ""
                      )

                      setErrorMessage(
                        ""
                      )
                    }}
                    placeholder="3XX XXXXXXX"
                    className="h-9 min-w-0 flex-1 bg-transparent px-3 py-1 text-sm outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p
                    className={`text-xs ${
                      phoneDigits.length >
                        0 &&
                      !/^3\d{9}$/.test(
                        phoneDigits
                      )
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {phoneDigits.length ===
                    0
                      ? "Enter a 10-digit Pakistan mobile number starting with 3."
                      : /^3\d{9}$/.test(
                            phoneDigits
                          )
                        ? "Valid Pakistan mobile number."
                        : "Number must contain exactly 10 digits and start with 3."}
                  </p>

                  <span className="shrink-0 text-xs text-muted-foreground">
                    {
                      phoneDigits.length
                    }
                    /10
                  </span>
                </div>
              </FieldLabel>
            </div>
          )}

          {/* STEP 4 */}

          {step === 3 && (
            <div className="space-y-6">

              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-[#102B4D]">
                  Upload Media
                </h2>

                <p className="text-sm text-slate-500">
                  Showcase your property with clear photos and an optional video.
                </p>
              </div>

              {/* PROPERTY PHOTOS */}
              <section className="space-y-5 rounded-2xl border border-[#E3E9F1] bg-white p-5 shadow-sm sm:p-6">

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#FBF4E6] p-3">
                      <ImagePlus className="size-5 text-[#B58A2A]" />
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-[#102B4D]">
                        Property Photos
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Add up to 10 photos of your property.
                      </p>
                    </div>
                  </div>

                  <span className="rounded-lg bg-[#F1F5F9] px-3 py-2 text-xs font-semibold text-[#102B4D]">
                    {existingImageUrls.length + images.length} / 10 photos
                  </span>
                </div>

                <div className="rounded-2xl border-2 border-dashed border-[#D7DFE9] bg-[#F9FBFD] px-5 py-9 text-center transition-colors hover:border-[#B58A2A]">

                  <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#FBF4E6]">
                    <ImagePlus className="size-7 text-[#B58A2A]" />
                  </div>

                  <h4 className="mt-4 text-base font-semibold text-[#102B4D]">
                    Show your property&apos;s best features
                  </h4>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                    Select clear photos of the exterior, rooms and important facilities.
                  </p>

                  <label className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B416B]">
                    <Upload className="size-4" />

                    Select Images

                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImages}
                      className="sr-only"
                    />
                  </label>

                  <p className="mt-3 text-xs text-slate-400">
                    JPG, PNG, WebP and other formats allowed by your existing upload handler
                  </p>
                </div>

                {/* SAVED PHOTOS */}
                {existingImageUrls.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#102B4D]">
                      Previously Uploaded Photos
                    </h4>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {existingImageUrls.map((imageUrl, index) => (
                        <div
                          key={imageUrl}
                          className="group relative overflow-hidden rounded-xl border border-[#E3E9F1] bg-white"
                        >
                          <div
                            role="img"
                            aria-label={`Saved property image ${index + 1}`}
                            className="aspect-[4/3] bg-slate-100 bg-cover bg-center"
                            style={{ backgroundImage: `url("${imageUrl}")` }}
                          />

                          <div className="flex items-center justify-between gap-2 px-3 py-2">
                            <span className="truncate text-xs font-medium text-slate-600">
                              Photo {index + 1}
                            </span>

                            <button
                              type="button"
                              aria-label={`Remove saved image ${index + 1}`}
                              onClick={() =>
                                setExistingImageUrls(current =>
                                  current.filter((_, i) => i !== index)
                                )
                              }
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* NEWLY SELECTED PHOTOS */}
                {images.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#102B4D]">
                      New Photos
                    </h4>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {images.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="overflow-hidden rounded-xl border border-[#E3E9F1] bg-white"
                        >
                          <div className="aspect-[4/3] overflow-hidden">
                            <MediaFileThumbnail file={file} />
                          </div>

                          <div className="flex items-center gap-2 px-3 py-2">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-medium text-[#102B4D]">
                                {file.name}
                              </p>

                              <p className="text-xs text-slate-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>

                            <button
                              type="button"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => removeImage(index)}
                              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* PROPERTY VIDEO */}
              <section className="space-y-5 rounded-2xl border border-[#E3E9F1] bg-white p-5 shadow-sm sm:p-6">

                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#FBF4E6] p-3">
                    <Video className="size-5 text-[#B58A2A]" />
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-[#102B4D]">
                      Property Video
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Optional — upload a video or add a public video link.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-[#102B4D]">
                    Upload Video File
                  </h4>

                  <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#DCE3ED] bg-[#F9FBFD] px-4 py-5 text-center text-sm font-medium text-[#102B4D] transition hover:border-[#B58A2A] hover:bg-[#FFFCF6]">
                    <Upload className="size-5 text-[#B58A2A]" />

                    <span>
                      {video
                        ? video.name
                        : existingVideoUrl
                          ? "Replace Saved Video"
                          : "Select Property Video"}
                    </span>

                    <span className="text-xs font-normal text-slate-500">
                      Maximum file size: 50 MB
                    </span>

                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleVideo}
                      className="sr-only"
                    />
                  </label>

                  {(video || existingVideoUrl) && (
                    <Button
                      type="button"
                      variant="outline"
                      className="gap-2"
                      onClick={() => {
                        setVideo(null);
                        setExistingVideoUrl("");
                      }}
                    >
                      <X className="size-4" />
                      Remove Video
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E3E9F1]" />
                  <span className="text-xs font-semibold text-slate-400">
                    OR ADD A LINK
                  </span>
                  <div className="h-px flex-1 bg-[#E3E9F1]" />
                </div>

                <VideoLinkField
                  value={String(values.propertyDetails?.videoLink ?? "")}
                  onChange={link =>
                    setValues(previous => ({
                      ...previous,
                      propertyDetails: {
                        ...previous.propertyDetails,
                        videoLink: link
                      }
                    }))
                  }
                />
              </section>

            </div>
          )}

          <ContinueDraftDialog
            open={showContinueDraft}
            onContinue={() => {
              if (pendingLocalDraft) {
                setValues(current => ({
                  ...current,
                  ...pendingLocalDraft.values
                }));

                if (typeof pendingLocalDraft.step === "number") {
                  setStep(
                    Math.max(
                      0,
                      Math.min(
                        steps.length - 1,
                        pendingLocalDraft.step
                      )
                    )
                  );
                }
              }

              setPendingLocalDraft(null);
              setShowContinueDraft(false);
              setAutoSaveReady(true);
              setAutoSaveStatus("saved");
            }}
            onStartNew={() => {
              try {
                localStorage.removeItem(localDraftKey);
              } catch (error) {
                console.error("Could not clear browser draft:", error);
              }

              setValues({ ...initialValues });
              setStep(0);
              setImages([]);
              setVideo(null);
              setExistingImageUrls([]);
              setExistingVideoUrl("");
              setErrorMessage("");

              setPendingLocalDraft(null);
              setShowContinueDraft(false);
              setAutoSaveReady(true);
              setAutoSaveStatus("saved");
            }}
          />

          {/* STEP 5 */}

          {step === 4 && (
            <div className="flex flex-col gap-6">


              <div>
                <h2 className="text-xl font-bold">
                  Boost &
                  Visibility
                  Options
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Choose how
                  your
                  property
                  should be
                  submitted.
                </p>
              </div>

              <div className="rounded-2xl border border-gold/30 bg-gold/5 p-5 md:p-6">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <h3 className="text-lg font-semibold">
                      Feature
                      Listing
                    </h3>

                    <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                      Featured
                      listings can
                      receive more
                      visibility
                      across
                      PlotVisitor.
                      Availability
                      depends on
                      your active
                      subscription
                      plan.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      values.featured
                    }
                    aria-label="Feature listing"
                    onClick={() =>
                      updateValue(
                        "featured",
                        !values.featured
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      values.featured
                        ? "bg-gold"
                        : "bg-muted-foreground/30"
                    }`}
                  >
                    <span
                      className={`absolute top-1 size-5 rounded-full bg-background shadow transition ${
                        values.featured
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>



              <PropertyListingPreview
                values={values}
                images={images}
                existingImageUrls={existingImageUrls}
                video={video}
                existingVideoUrl={existingVideoUrl}
              />


              <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                Submitted
                properties
                will be sent
                for admin
                review. They
                will appear
                publicly after
                approval.
              </div>
            </div>
          )}
        </section>

        {/* ACTIONS */}

        <div className="flex flex-col-reverse gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            {step > 0 && (
              <Button
                type="button"
                variant="outline"
                disabled={
                  isProcessing
                }
                onClick={
                  previousStep
                }
              >
                <ArrowLeft className="size-4" />

                Back
              </Button>
            )}
{process.env.NODE_ENV === "development" && !user && (
  <span role="status" className="self-center text-xs text-muted-foreground">
    {autoSaveStatus === "saving" ? "Saving..." :
     autoSaveStatus === "saved" ? "All changes saved" :
     autoSaveStatus === "error" ? "Auto-save unavailable" :
     "Restoring draft..."}
  </span>
)}

            
          </div>

          {step <
          steps.length -
            1 ? (
            <Button
              type="button"
              disabled={
  isProcessing ||
  (step === 0 &&
    (
      values.title.trim().length < 3 ||
      !values.propertyType ||
      !values.propertySubtype ||
      !propertySubtypes[values.propertyType]?.includes(
        values.propertySubtype
      )
    ))
}
              onClick={
                nextStep
              }
            >
              Next

              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              disabled={
                isProcessing
              }
              onClick={() =>
                void saveListing(
                  "submit"
                )
              }
            >
              {processingMode ===
              "submit" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}

              Submit
              Property
            </Button>
          )}
        </div>
      </div>
    )
  }

const FieldLabel = ({
  title,
  required = false,
  children,
}: {
  title: string
  required?: boolean
  children: ReactNode
}) => {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-sm font-semibold text-foreground">
        {title}

        {required && (
          <span className="text-destructive">
            {" "}
            *
          </span>
        )}
      </span>

      {children}
    </label>
  )
}

const ChoiceButton = ({
  selected,
  label,
  onClick,
}: {
  selected: boolean
  label: string
  onClick: () => void
}) => {
  return (
    <button
      type="button"
      onClick={
        onClick
      }
      className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
        selected
          ? "border-gold bg-gold/10 text-foreground"
          : "border-border bg-background text-muted-foreground hover:border-gold/50"
      }`}
    >
      {label}
    </button>
  )
}

const SummaryRow = ({
  label,
  value,
}: {
  label: string
  value: string
}) => {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2">
      <span className="text-muted-foreground">
        {label}
      </span>

      <span className="max-w-[65%] text-right font-medium break-words text-foreground">
        {value}
      </span>
    </div>
  )
}

export default AddPropertyClient




















