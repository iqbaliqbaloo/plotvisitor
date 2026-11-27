"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ClipboardList,
  MessageSquareText,
  Search,
} from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"

import {
  getSupportRequests,
  type SupportRequestRecord,
  type SupportRequestStatus,
} from "@/lib/firebase/support-requests"
import { firebaseAuth } from "@/lib/firebase/client"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const subjectLabels: Record<string, string> = {
  "general-inquiry": "General Inquiry",
  account: "Account",
  "property-listing": "Property Listing",
  dealer: "Dealer",
  "visit-request": "Visit Request",
  subscription: "Subscription",
  payment: "Payment",
  "technical-issue": "Technical Issue",
  other: "Other",
}

const statusLabels: Record<SupportRequestStatus, string> = {
  pending: "Pending",
  "in-review": "In Review",
  resolved: "Resolved",
}

const statusClasses: Record<SupportRequestStatus, string> = {
  pending: "bg-gold/15 text-gold",
  "in-review": "bg-primary/10 text-primary",
  resolved: "bg-success/10 text-success",
}

const formatSubmittedDate = (date: string) => {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date))
}

const ComplaintsPage = () => {
  const [requests, setRequests] = useState<SupportRequestRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const syncRequests = async () => {
      try {
        const userRequests = await getSupportRequests()
        setRequests(userRequests)
        setError(null)
      } catch (caughtError) {
        console.error(
          "ComplaintsPage: failed to load support requests",
          caughtError
        )
        setError("Unable to load your support requests")
      } finally {
        setIsLoading(false)
      }
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      if (!user) {
        setRequests([])
        setIsLoading(false)
        setError(null)
        return
      }

      void syncRequests()
    })

    return () => {
      unsubscribe()
    }
  }, [])

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
            <ClipboardList className="size-5" />
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="text-xl font-bold text-foreground">
              My Complaints
            </h1>

            <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
              Review your submitted complaints and feedback requests along
              with their current status.
            </p>
          </div>
        </div>
      </section>

      {isLoading ? (
        <section className="flex min-h-96 items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          Loading your complaints...
        </section>
      ) : error ? (
        <section className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </section>
      ) : requests.length === 0 ? (
        <section className="flex min-h-96 flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-border bg-card p-6 text-center sm:p-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Search className="size-6" />
          </div>

          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="text-lg font-bold text-foreground">
              No complaints submitted
            </h2>

            <p className="text-sm leading-6 text-muted-foreground">
              Complaints and feedback requests submitted through the Support
              page will appear here.
            </p>
          </div>

          <Link
            href="/portal/account/support"
            className={buttonVariants()}
          >
            Submit a Request
          </Link>
        </section>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-border bg-card p-5 sm:p-6"
            >
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <MessageSquareText className="size-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold text-foreground">
                          {subjectLabels[request.subject] ?? request.subject}
                        </h2>

                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground">
                          {request.requestType}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Submitted {formatSubmittedDate(request.createdAt as string)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "w-fit rounded-full px-3 py-1 text-xs font-semibold",
                      statusClasses[request.status]
                    )}
                  >
                    {statusLabels[request.status]}
                  </span>
                </div>

                <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-foreground">
                  {request.message}
                </p>

                <div className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground">Name</p>

                    <p className="mt-1 wrap-break-word font-medium text-foreground">
                      {request.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground">Phone</p>

                    <p className="mt-1 wrap-break-word font-medium text-foreground">
                      {request.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground">Email</p>

                    <p className="mt-1 break-all font-medium text-foreground">
                      {request.email}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default ComplaintsPage