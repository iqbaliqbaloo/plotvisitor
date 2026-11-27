"use client"

import {
  useEffect,
  useMemo,
  useState,
} from "react"
import Link from "next/link"
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  MapPin,
  Pencil,
  Search,
  Trash2,
} from "lucide-react"

import { useAuthUser } from "@/hooks/use-auth-user"
import {
  deletePropertyDraft,
  watchUserProperties,
  type FirebaseProperty,
} from "@/lib/firebase/properties"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"

type ListingStatus =
  | "active"
  | "pending"
  | "draft"

type ListingStatusFilter =
  | "all"
  | ListingStatus

const listingStatusLabels: Record<
  ListingStatus,
  string
> = {
  active: "Active",
  pending: "Pending",
  draft: "Draft",
}

const listingStatusClasses: Record<
  ListingStatus,
  string
> = {
  active:
    "border-green-200 bg-green-100 text-green-700",
  pending:
    "border-gold/30 bg-gold/15 text-gold",
  draft:
    "border-border bg-secondary text-muted-foreground",
}

function getListingStatus(
  property: FirebaseProperty
): ListingStatus {
  const status =
    property.approvalStatus
      ?.trim()
      .toLowerCase()

  if (
    status === "approved" ||
    status === "active"
  ) {
    return "active"
  }

  if (
    status === "pending" ||
    status === "in_process" ||
    status === "under_review"
  ) {
    return "pending"
  }

  return "draft"
}

function getPropertyImage(
  property: FirebaseProperty
) {
  if (
    property.images &&
    property.images.length > 0
  ) {
    return property.images[0]
  }

  if (
    property.imageUrls &&
    property.imageUrls.length > 0
  ) {
    return property.imageUrls[0]
  }

  return ""
}

function getPropertyLocation(
  property: FirebaseProperty
) {
  const values = [
    property.location,
    property.city,
  ].filter(Boolean)

  return values.join(", ") || "Location unavailable"
}

function getPropertyPrice(
  property: FirebaseProperty
) {
  if (
    typeof property.priceLacs ===
    "number"
  ) {
    return `PKR ${property.priceLacs.toLocaleString()} Lac`
  }

  if (
    typeof property.price === "number"
  ) {
    return `PKR ${property.price.toLocaleString()}`
  }

  return "Price on request"
}

function getPropertyPurpose(
  property: FirebaseProperty
) {
  const purpose =
    property.purpose
      ?.trim()
      .toLowerCase()

  if (purpose === "rent") {
    return "For Rent"
  }

  return "For Sale"
}

function getPropertyHref(
  property: FirebaseProperty
) {
  // Open the real Firestore document directly.
  // This works reliably for draft, pending, and approved listings.
  return `/portal/properties/${property.id}`
}

const MyListingsClient = () => {
  const {
    user,
    loading: authLoading,
  } = useAuthUser()

  const [listings, setListings] =
    useState<FirebaseProperty[]>([])

  const [listingsLoading, setListingsLoading] =
    useState(true)

  const [errorMessage, setErrorMessage] =
    useState("")

  const [searchQuery, setSearchQuery] =
    useState("")

  const [statusFilter, setStatusFilter] =
    useState<ListingStatusFilter>("all")

  const [
    deletingDraftId,
    setDeletingDraftId,
  ] = useState<string | null>(
    null
  )

  const handleDeleteDraft =
    async (
      listing:
        FirebaseProperty
    ) => {
      if (!user) {
        return
      }

      const confirmed =
        window.confirm(
          `Delete draft "${listing.title}"? This action cannot be undone.`
        )

      if (!confirmed) {
        return
      }

      try {
        setDeletingDraftId(
          listing.id
        )

        setErrorMessage(
          ""
        )

        await deletePropertyDraft(
          {
            ownerId:
              user.uid,

            propertyDocumentId:
              listing.id,
          }
        )
      } catch (error) {
        console.error(
          "Failed to delete draft:",
          error
        )

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to delete this draft."
        )
      } finally {
        setDeletingDraftId(
          null
        )
      }
    }

  useEffect(() => {
    if (!user) {
      return
    }

    const unsubscribe =
      watchUserProperties(
        user.uid,
        (nextListings) => {
          setListings(nextListings)
          setListingsLoading(false)
          setErrorMessage("")
        },
        (error) => {
          console.error(
            "Failed to load user listings:",
            error
          )

          setListingsLoading(false)
          setErrorMessage(
            "Unable to load your listings."
          )
        }
      )

    return unsubscribe
  }, [user])

  const listingCounts = useMemo(
    () => {
      const statuses =
        listings.map(
          getListingStatus
        )

      return {
        total: listings.length,

        active: statuses.filter(
          (status) =>
            status === "active"
        ).length,

        pending: statuses.filter(
          (status) =>
            status === "pending"
        ).length,

        draft: statuses.filter(
          (status) =>
            status === "draft"
        ).length,
      }
    },
    [listings]
  )

  const filteredListings =
    useMemo(() => {
      const normalizedSearch =
        searchQuery
          .trim()
          .toLowerCase()

      return listings.filter(
        (listing) => {
          const listingStatus =
            getListingStatus(
              listing
            )

          const matchesStatus =
            statusFilter === "all" ||
            listingStatus ===
              statusFilter

          const searchableValues = [
            listing.title,
            listing.location,
            listing.city,
            listing.id,
            typeof listing.propertyId ===
            "string"
              ? listing.propertyId
              : "",
          ]
            .join(" ")
            .toLowerCase()

          const matchesSearch =
            normalizedSearch.length ===
              0 ||
            searchableValues.includes(
              normalizedSearch
            )

          return (
            matchesStatus &&
            matchesSearch
          )
        }
      )
    }, [
      listings,
      searchQuery,
      statusFilter,
    ])

  if (
    authLoading ||
    (user && listingsLoading)
  ) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-card p-6">
        <p className="text-sm text-muted-foreground">
          Loading your listings...
        </p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-center">
        <FileText className="size-8 text-muted-foreground" />

        <h2 className="text-lg font-semibold text-foreground">
          Login required
        </h2>

        <p className="text-sm text-muted-foreground">
          Please log in to view your
          property listings.
        </p>

        <Link
          href="/auth"
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
        >
          Log In
        </Link>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      <section
        aria-label="Listing summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                Total Listings
              </p>

              <p className="mt-1 text-2xl font-bold text-foreground">
                {listingCounts.total}
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
              <FileText className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                Active
              </p>

              <p className="mt-1 text-2xl font-bold text-foreground">
                {listingCounts.active}
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <CheckCircle2 className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                Pending
              </p>

              <p className="mt-1 text-2xl font-bold text-foreground">
                {listingCounts.pending}
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold">
              <Clock3 className="size-5" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                Drafts
              </p>

              <p className="mt-1 text-2xl font-bold text-foreground">
                {listingCounts.draft}
              </p>
            </div>

            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
              <FileText className="size-5" />
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Listing filters"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />

          <Input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(
                event.target.value
              )
            }
            placeholder="Search by title, location or property ID"
            aria-label="Search your listings"
            className="pl-9"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) =>
            setStatusFilter(
              value as ListingStatusFilter
            )
          }
        >
          <SelectTrigger
            className="w-full sm:w-48"
            aria-label="Filter listings by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="all">
              All Listings (
              {listingCounts.total})
            </SelectItem>

            <SelectItem value="active">
              Active (
              {listingCounts.active})
            </SelectItem>

            <SelectItem value="pending">
              Pending (
              {listingCounts.pending})
            </SelectItem>

            <SelectItem value="draft">
              Drafts (
              {listingCounts.draft})
            </SelectItem>
          </SelectContent>
        </Select>
      </section>

      {filteredListings.length > 0 ? (
        <section
          aria-label="Your listings"
          className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredListings.map(
            (listing) => {
              const listingStatus =
                getListingStatus(
                  listing
                )

              const propertyImage =
                getPropertyImage(
                  listing
                )

              const propertyId =
                typeof listing.propertyId ===
                "string"
                  ? listing.propertyId
                  : listing.id

              return (
                <article
                  key={listing.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md transition-colors duration-300 hover:border-gold"
                >
                  <PropertyThumbnail
                    className="aspect-4/3"
                    src={propertyImage}
                  >
                    <div className="absolute top-0 right-0 left-0 z-20 flex w-full items-center justify-between gap-2 p-2">
                      <Badge className="cursor-default">
                        {getPropertyPurpose(
                          listing
                        )}
                      </Badge>

                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-semibold",
                          listingStatusClasses[
                            listingStatus
                          ]
                        )}
                      >
                        {
                          listingStatusLabels[
                            listingStatus
                          ]
                        }
                      </span>
                    </div>
                  </PropertyThumbnail>

                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <h2 className="line-clamp-1 text-base font-semibold text-foreground">
                      {listing.title}
                    </h2>

                    <span className="text-lg font-bold text-gold">
                      {getPropertyPrice(
                        listing
                      )}
                    </span>

                    <p className="line-clamp-1 flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />

                      {getPropertyLocation(
                        listing
                      )}
                    </p>

                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      Property ID:{" "}
                      {propertyId}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
                      <span className="line-clamp-1 flex min-w-0 items-center gap-1">
                        {typeof listing.bedrooms ===
                          "number" &&
                          listing.bedrooms >
                            0 &&
                          `${listing.bedrooms} Beds | `}

                        {typeof listing.bathrooms ===
                          "number" &&
                          listing.bathrooms >
                            0 &&
                          `${listing.bathrooms} Baths | `}

                        {listing.area ||
                          "Area unavailable"}
                      </span>

                      <div className="flex shrink-0 items-center gap-1">
                        {listingStatus ===
                          "draft" && (
                          <>
                            <Link
                              href={`/portal/account/my-listings/add?draft=${encodeURIComponent(
                                listing.id
                              )}`}
                              aria-label={`Edit ${listing.title}`}
                              title="Edit draft"
                              className="inline-flex items-center justify-center rounded-full border border-border bg-background p-1.5 text-foreground transition-colors hover:border-gold hover:text-gold"
                            >
                              <Pencil className="size-3.5" />
                            </Link>

                            <button
                              type="button"
                              aria-label={`Delete ${listing.title}`}
                              title="Delete draft"
                              disabled={
                                deletingDraftId ===
                                listing.id
                              }
                              onClick={() =>
                                void handleDeleteDraft(
                                  listing
                                )
                              }
                              className="inline-flex items-center justify-center rounded-full border border-destructive/25 bg-background p-1.5 text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingDraftId ===
                              listing.id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="size-3.5" />
                              )}
                            </button>
                          </>
                        )}

                        <Link
                          href={getPropertyHref(
                            listing
                          )}
                          aria-label={`View ${listing.title}`}
                          title="View listing"
                          className="inline-flex items-center justify-center rounded-full bg-primary p-1.5 text-secondary backdrop-blur-sm transition-colors hover:bg-gold"
                        >
                          <ArrowUpRight className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              )
            }
          )}
        </section>
      ) : (
        <section className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card p-6 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Search className="size-6" />
          </div>

          <div className="flex max-w-md flex-col gap-1">
            <h2 className="text-lg font-semibold text-foreground">
              No listings found
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {listings.length === 0
                ? "You do not have any property listings in Firebase yet."
                : "Try changing the search text or selected listing status."}
            </p>
          </div>
        </section>
      )}
    </div>
  )
}

export default MyListingsClient
