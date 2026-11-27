const RECENTLY_VIEWED_PROPERTIES_KEY =
  "plotvisitor-recently-viewed-properties"

export const RECENTLY_VIEWED_PROPERTIES_EVENT =
  "recently-viewed-properties-change"

const MAX_RECENTLY_VIEWED_PROPERTIES = 20

export const getRecentlyViewedPropertySlugs = (): string[] => {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const storedSlugs = window.localStorage.getItem(
      RECENTLY_VIEWED_PROPERTIES_KEY
    )

    if (!storedSlugs) {
      return []
    }

    const parsedSlugs: unknown = JSON.parse(storedSlugs)

    if (!Array.isArray(parsedSlugs)) {
      return []
    }

    return parsedSlugs.filter(
      (slug): slug is string => typeof slug === "string"
    )
  } catch {
    return []
  }
}

export const addRecentlyViewedProperty = (
  propertySlug: string
) => {
  if (typeof window === "undefined") {
    return
  }

  const currentSlugs = getRecentlyViewedPropertySlugs()

  const updatedSlugs = [
    propertySlug,
    ...currentSlugs.filter((slug) => slug !== propertySlug),
  ].slice(0, MAX_RECENTLY_VIEWED_PROPERTIES)

  window.localStorage.setItem(
    RECENTLY_VIEWED_PROPERTIES_KEY,
    JSON.stringify(updatedSlugs)
  )

  window.dispatchEvent(
    new Event(RECENTLY_VIEWED_PROPERTIES_EVENT)
  )
}