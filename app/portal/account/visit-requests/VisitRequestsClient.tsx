"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  XCircle,
} from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"

import {
  cancelVisitRequest,
  getVisitRequests,
  type VisitRequestRecord,
} from "@/lib/firebase/visit-requests"
import { firebaseAuth } from "@/lib/firebase/client"
import { cn } from "@/lib/utils"
import BackButton from "@/components/shared/BackButton"
import {
  Button,
  buttonVariants,
} from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type VisitRequestStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"

type StatusFilter = "All" | VisitRequestStatus

const statusFilters: StatusFilter[] = [
  "All",
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
]

const summaryStatuses: VisitRequestStatus[] = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
]

const statusStyles: Record<
  VisitRequestStatus,
  string
> = {
  Pending:
    "border-amber-200 bg-amber-50 text-amber-700",
  Confirmed:
    "border-green-200 bg-green-50 text-green-700",
  Completed:
    "border-blue-200 bg-blue-50 text-blue-700",
  Cancelled:
    "border-border bg-secondary text-muted-foreground",
}

const statusIcons: Record<
  VisitRequestStatus,
  typeof Clock3
> = {
  Pending: Clock3,
  Confirmed: CheckCircle2,
  Completed: CheckCircle2,
  Cancelled: XCircle,
}

const VisitRequestsClient = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All")
  const [visitRequests, setVisitRequests] =
    useState<VisitRequestRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const syncVisitRequests = async () => {
      try {
        const userRequests = await getVisitRequests()
        setVisitRequests(userRequests)
        setError(null)
      } catch (caughtError) {
        console.error(
          "VisitRequestsClient: failed to load visit requests",
          caughtError
        )
        setError("Unable to load your visit requests")
      } finally {
        setIsLoading(false)
      }
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user) {
        setVisitRequests([])
        setIsLoading(false)
        setError(null)
        return
      }

      void syncVisitRequests()
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const normalizedSearchQuery = searchQuery
    .trim()
    .toLowerCase()

  const filteredVisitRequests = visitRequests.filter(
    (request) => {
      const matchesStatus =
        statusFilter === "All" ||
        request.status === statusFilter

      const matchesSearch =
        normalizedSearchQuery.length === 0 ||
        request.propertyTitle
          .toLowerCase()
          .includes(normalizedSearchQuery) ||
        request.propertyLocation
          .toLowerCase()
          .includes(normalizedSearchQuery) ||
        request.id
          .toLowerCase()
          .includes(normalizedSearchQuery)

      return matchesStatus && matchesSearch
    }
  )

  const handleCancelRequest = async (requestId: string) => {
    try {
      await cancelVisitRequest(requestId)
      setVisitRequests((currentRequests) =>
        currentRequests.map((request) =>
          request.id === requestId
            ? {
                ...request,
                status: "Cancelled",
              }
            : request
        )
      )
    } catch (caughtError) {
      console.error(
        "VisitRequestsClient: failed to cancel visit request",
        caughtError
      )
      setError("Unable to cancel the visit request")
    }
  }

  const handleClearFilters = () => {
    setSearchQuery("")
    setStatusFilter("All")
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-start gap-4">
        <BackButton
          fallbackHref="/portal/account"
          className="mt-0.5 shrink-0"
        />

        <div>
          <h1 className="text-xl font-bold text-foreground">
            Visit Requests
          </h1>

          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Review your requested property visits and their
            current status.
          </p>
        </div>
      </div>

      {error && (
        <section className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </section>
      )}

      <section
        aria-label="Visit request summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryStatuses.map((status) => {
          const Icon = statusIcons[status]
          const requestCount = visitRequests.filter(
            (request) => request.status === status
          ).length
          const isActive = statusFilter === status

          return (
            <button
              key={status}
              type="button"
              onClick={() =>
                setStatusFilter(
                  isActive ? "All" : status
                )
              }
              aria-pressed={isActive}
              className={cn(
                "flex cursor-pointer items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary",
                isActive && "border-primary"
              )}
            >
              <div
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full border",
                  statusStyles[status]
                )}
              >
                <Icon className="size-5" />
              </div>

              <div>
                <p className="text-lg font-bold text-foreground">
                  {requestCount}
                </p>

                <p className="text-sm text-muted-foreground">
                  {status}
                </p>
              </div>
            </button>
          )
        })}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
          <div className="shrink-0">
            <h2 className="text-lg font-bold text-foreground">
              Your Requests
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {filteredVisitRequests.length}{" "}
              {filteredVisitRequests.length === 1
                ? "request"
                : "requests"}{" "}
              found
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-[minmax(0,1fr)_180px] lg:max-w-xl">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                type="search"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder="Search by property or request ID"
                aria-label="Search visit requests"
                className="h-11 w-full rounded-xl bg-background pr-4 pl-10"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as StatusFilter)
              }
            >
              <SelectTrigger
                aria-label="Filter visit requests by status"
                className="h-11 w-full rounded-xl bg-background"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>

              <SelectContent>
                {statusFilters.map((status) => (
                  <SelectItem
                    key={status}
                    value={status}
                  >
                    {status === "All"
                      ? "All statuses"
                      : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-card px-5 py-10 text-sm text-muted-foreground">
            Loading visit requests...
          </div>
        ) : filteredVisitRequests.length > 0 ? (
          <div className="grid gap-4">
            {filteredVisitRequests.map((request) => {
              const StatusIcon =
                statusIcons[request.status]
              const canCancel =
                request.status === "Pending"

              return (
                <article
                  key={request.id}
                  className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  <div className="flex flex-col md:flex-row">
                    <Link
                      href={`/portal/properties/${request.propertySlug}`}
                      aria-label={`View ${request.propertyTitle}`}
                      className="relative aspect-video w-full shrink-0 overflow-hidden bg-secondary md:aspect-auto md:w-56"
                    >
                      <Image
                        src={request.propertyImage}
                        alt={request.propertyTitle}
                        fill
                        sizes="(max-width: 767px) 100vw, 224px"
                        className="object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 sm:p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/portal/properties/${request.propertySlug}`}
                              className="text-lg font-semibold text-foreground transition-colors hover:text-primary"
                            >
                              {request.propertyTitle}
                            </Link>

                            <span className="text-xs text-muted-foreground">
                              {request.id}
                            </span>
                          </div>

                          <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
                            <MapPin className="mt-1 size-4 shrink-0" />

                            <span>
                              {request.propertyLocation}
                            </span>
                          </p>
                        </div>

                        <span
                          className={cn(
                            "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                            statusStyles[request.status]
                          )}
                        >
                          <StatusIcon className="size-3.5" />

                          {request.status}
                        </span>
                      </div>

                      <dl className="grid gap-4 text-sm sm:grid-cols-3">
                        <div>
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <CalendarDays className="size-4" />
                            Visit date
                          </dt>

                          <dd className="mt-1 font-medium text-foreground">
                            {request.requestedDate}
                          </dd>
                        </div>

                        <div>
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <Clock3 className="size-4" />
                            Visit time
                          </dt>

                          <dd className="mt-1 font-medium text-foreground">
                            {request.requestedTime}
                          </dd>
                        </div>

                        <div>
                          <dt className="text-muted-foreground">
                            Requested on
                          </dt>

                          <dd className="mt-1 font-medium text-foreground">
                            {request.submittedDate}
                          </dd>
                        </div>
                      </dl>

                    <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end">
  <Link
    href={`/portal/properties/${request.propertySlug}`}
    className={cn(
      buttonVariants({ variant: "outline" }),
      "w-full rounded-xl sm:w-auto"
    )}
  >
    View Property
  </Link>

  {canCancel && (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        void handleCancelRequest(request.id)
      }}
      className="w-full rounded-xl border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
    >
      Cancel Request
    </Button>
  )}
</div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-5 py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-secondary">
              <CalendarDays className="size-6 text-muted-foreground" />
            </div>

            <h2 className="mt-4 text-lg font-bold text-foreground">
              No visit requests found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              No requests match your current search or
              selected status.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={handleClearFilters}
              className="mt-5 rounded-xl"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}

export default VisitRequestsClient