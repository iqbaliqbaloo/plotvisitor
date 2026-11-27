export const SAVED_PROPERTIES_KEY = "plotvisitor-saved-properties"
export const SAVED_PROPERTIES_EVENT = "saved-properties-change"

export function getSavedPropertySlugs(): string[] {
  if (typeof window === "undefined") return []

  try {
    const saved = JSON.parse(
      localStorage.getItem(SAVED_PROPERTIES_KEY) ?? "[]"
    )

    return Array.isArray(saved)
      ? saved.filter((slug): slug is string => typeof slug === "string")
      : []
  } catch {
    return []
  }
}

export function isPropertySaved(slug: string): boolean {
  return getSavedPropertySlugs().includes(slug)
}

export function toggleSavedProperty(slug: string): boolean {
  const savedSlugs = getSavedPropertySlugs()
  const saved = savedSlugs.includes(slug)

  const updatedSlugs = saved
    ? savedSlugs.filter((savedSlug) => savedSlug !== slug)
    : [...savedSlugs, slug]

  localStorage.setItem(SAVED_PROPERTIES_KEY, JSON.stringify(updatedSlugs))
  window.dispatchEvent(new Event(SAVED_PROPERTIES_EVENT))

  return !saved
}