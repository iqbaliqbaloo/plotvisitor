"use client"

import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import type { Dealer } from "@/lib/data/dealers"
import { watchDealers } from "@/lib/firebase/dealers"

import PortalSectionHeader from "@/components/portal/PortalSectionHeader"
import DealerCard from "@/components/portal/dealers/DealerCard"

function isVerifiedDealer(
  dealer: Dealer
) {
  const status =
    dealer.verificationStatus
      ?.trim()
      .toLowerCase()

  return (
    status === "verified" ||
    status === "approved"
  )
}

function dealerPriority(
  dealer: Dealer
) {
  const verified =
    isVerifiedDealer(dealer)

  const premium =
    dealer.isPremium === true

  // 1 = Verified + Premium
  if (verified && premium) {
    return 1
  }

  // 2 = Premium without verification
  if (premium) {
    return 2
  }

  // 3 = Everyone else
  return 3
}

export default function DealersPage() {
  const [visibleCount, setVisibleCount] = useState(24)
  const [
    dealers,
    setDealers,
  ] = useState<Dealer[]>([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [dealerLoadError, setDealerLoadError] =
    useState<string | null>(null)

  useEffect(() => {
    return watchDealers(
      (liveDealers) => {
        setDealerLoadError(null)
        setDealers(liveDealers)

        setLoading(
          false
        )
      },

      (error) => {
        console.error("Unable to load dealers:", error)

        const message =
          error.message || "Unknown Firebase error"

        setDealerLoadError(
          `Unable to load dealers: ${message}`
        )

        setLoading(
          false
        )
      }
    )
  }, [])

  const sortedDealers =
    useMemo(() => {
      return dealers
        .map(
          (
            dealer,
            originalIndex
          ) => ({
            dealer,
            originalIndex,
          })
        )
        .sort(
          (a, b) => {
            const priorityDifference =
              dealerPriority(
                a.dealer
              ) -
              dealerPriority(
                b.dealer
              )

            if (
              priorityDifference !==
              0
            ) {
              return priorityDifference
            }

            // Keep Firestore's existing order
            // inside the same priority group.
            return (
              a.originalIndex -
              b.originalIndex
            )
          }
        )
        .map(
          (item) =>
            item.dealer
        )
    }, [
      dealers,
    ])

  return (
    <div className="flex w-full flex-col gap-6">
      <PortalSectionHeader title="Dealers" />

      {loading ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Loading dealers...
        </p>
      ) : sortedDealers.length >
        0 ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
          {sortedDealers.slice(0, visibleCount).map(
            (dealer) => (
              <DealerCard
                key={
                  dealer.id
                }
                dealer={
                  dealer
                }
              />
            )
          )}
          <ListingScrollTrigger
            hasMore={visibleCount < sortedDealers.length}
            onLoadMore={() => setVisibleCount(count => count + 24)}
          />
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-muted-foreground">
          {dealerLoadError ?? "No dealers yet."}
        </p>
      )}
    </div>
  )
}
