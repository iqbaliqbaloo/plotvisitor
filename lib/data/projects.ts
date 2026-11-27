export interface Project {
  slug: string

  id?: string

  title: string

  type:
    | "Residential"
    | "Commercial"

  city: string

  area: string

  location: string

  priceMinLacs: number

  priceMaxLacs: number

  overview: string

  features: string[]

  contactPhone: string

  whatsappNumber?: string

  images: string[]

  brochureUrl: string

  pdfName?: string

  createdAt?: unknown

  updatedAt?: unknown
}

export const projectPriceRanges = [
  "All Prices",
  "Under 50 Lac",
  "50 Lac - 1 Crore",
  "1 - 2 Crore",
  "Above 2 Crore",
] as const

export type ProjectPriceRange =
  (typeof projectPriceRanges)[number]

export function matchesProjectCity(
  project: Project,
  city: string
): boolean {
  if (city === "All Cities") {
    return true
  }

  return project.city === city
}

export function matchesProjectType(
  project: Project,
  type: string
): boolean {
  if (type === "All Types") {
    return true
  }

  return project.type === type
}

export function matchesProjectPriceRange(
  project: Project,
  range: string
): boolean {
  if (range === "All Prices") {
    return true
  }

  const {
    priceMinLacs,
    priceMaxLacs,
  } = project

  switch (
    range as ProjectPriceRange
  ) {
    case "Under 50 Lac":
      return priceMinLacs < 50

    case "50 Lac - 1 Crore":
      return (
        priceMaxLacs >= 50 &&
        priceMinLacs <= 100
      )

    case "1 - 2 Crore":
      return (
        priceMaxLacs >= 100 &&
        priceMinLacs <= 200
      )

    case "Above 2 Crore":
      return priceMaxLacs > 200

    default:
      return true
  }
}

/*
 * No hardcoded project records live here anymore.
 * Real projects come from:
 *
 * lib/firebase/projects.ts
 * Firestore collection: cmsProjects
 */