"use client"

import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { Check, GitCompareArrows } from "lucide-react"
import {
  getCompareSnapshot,
  getServerCompareSnapshot,
  parseCompareIds,
  subscribeCompare,
  toggleCompareId,
} from "@/lib/property-compare-selection"

type Props = {
  propertyId: string
  className?: string
}

export default function PropertyCompareButton({
  propertyId,
  className = "",
}: Props) {
  const [feedback, setFeedback] = useState("")

  const snapshot = useSyncExternalStore(
    subscribeCompare,
    getCompareSnapshot,
    getServerCompareSnapshot
  )

  const selectedIds = parseCompareIds(snapshot)
  const selected = selectedIds.includes(propertyId)
  const full = selectedIds.length >= 3 && !selected

  function handleCompare() {
    setFeedback("")

    if (full) {
      setFeedback("Maximum 3 properties. Remove one to add another.")
      return
    }

    const success = toggleCompareId(propertyId)

    setFeedback(
      success
        ? selected
          ? "Property removed from comparison."
          : "Property added to comparison."
        : "Unable to update comparison. Please try again."
    )
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCompare}
        aria-pressed={selected}
        className={`${className} inline-flex items-center gap-1.5 ${
          selected
            ? "border-[#D3A521] bg-[#102B4D] text-white"
            : "border-[#D3A521] hover:border-[#D3A521] hover:text-[#B58A2A]"
        }`}
        title={
          full
            ? "Maximum 3 properties. Remove one to add another."
            : selected
              ? "Remove from comparison"
              : "Add this property to comparison"
        }
      >
        {selected ? (
          <Check className="size-3.5 text-[#D3A521]" />
        ) : (
          <GitCompareArrows className="size-3.5 text-[#D3A521]" />
        )}
        {selected
          ? "Added to Compare"
          : full
            ? "Compare Full (3/3)"
            : "Add to Compare"}
      </button>

      {selectedIds.length > 0 && (
        <Link
          href="/portal/properties/compare"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B58A2A] hover:underline"
        >
          View Comparison ({selectedIds.length}/3)
        </Link>
      )}

      <span role="status" className="sr-only">
        {feedback}
      </span>
    </span>
  )
}
