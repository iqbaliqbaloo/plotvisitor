import { parseLocalDate } from "@/lib/content-utils"
import { sortOptions, type Property, type SortOption } from "@/lib/data/properties"

export function formatPriceLacs(priceLacs: number): string {
  if (priceLacs >= 100) {
    const crore = priceLacs / 100
    const rounded = crore % 1 === 0 ? crore.toFixed(0) : crore.toFixed(2)
    return `PKR ${rounded} Crore`
  }
  return `PKR ${priceLacs.toFixed(1)} Lacs`
}

export function formatPriceRangeLacs(minLacs: number, maxLacs: number): string {
  return `${formatPriceLacs(minLacs)} - ${formatPriceLacs(maxLacs)}`
}

export function timeAgo(iso: string): string {
  const date = parseLocalDate(iso)
  const diffMs = Date.now() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return "Today"
  if (diffDays === 1) return "1 day ago"
  if (diffDays < 7) return `${diffDays} days ago`

  const weeks = Math.floor(diffDays / 7)
  if (weeks < 5) return weeks === 1 ? "1 week ago" : `${weeks} weeks ago`

  const months = Math.floor(diffDays / 30)
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`

  const years = Math.floor(diffDays / 365)
  return years === 1 ? "1 year ago" : `${years} years ago`
}

export function matchesSearchText(property: Property, query: string): boolean {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) return true

  const haystack =
    `${property.title} ${property.type} ${property.city} ${property.location}`.toLowerCase()
  return haystack.includes(trimmed)
}

export function minCountFromOption(option: string): number {
  if (option === "Any") return 0
  return Number(option.replace("+", "")) || 0
}

export function sortProperties(
  items: Property[],
  sortBy: SortOption
): Property[] {
  const sorted = [...items]

  switch (sortBy) {
    case "Newest":
      return sorted.sort((a, b) => b.postedAt.localeCompare(a.postedAt))
    case "Oldest":
      return sorted.sort((a, b) => a.postedAt.localeCompare(b.postedAt))
    case sortOptions[2]:
      return sorted.sort((a, b) => a.priceLacs - b.priceLacs)
    case sortOptions[3]:
      return sorted.sort((a, b) => b.priceLacs - a.priceLacs)
    case "Most Popular":
      return sorted.sort((a, b) => b.views - a.views)
    default:
      return sorted
  }
}

