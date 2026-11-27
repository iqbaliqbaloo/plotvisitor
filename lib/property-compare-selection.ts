const KEY = "pv:compare:property-ids:v1"
const EVENT = "pv:compare:changed"
const LIMIT = 3

export function parseCompareIds(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return []

    return [...new Set(
      value.filter(
        (id): id is string =>
          typeof id === "string" &&
          id.trim().length > 0 &&
          id.length <= 150
      )
    )].slice(0, LIMIT)
  } catch {
    return []
  }
}

export function getCompareSnapshot(): string {
  if (typeof window === "undefined") return "[]"
  try {
    return localStorage.getItem(KEY) ?? "[]"
  } catch {
    return "[]"
  }
}

export function getServerCompareSnapshot(): string {
  return "[]"
}

export function subscribeCompare(
  callback: () => void
): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) callback()
  }

  window.addEventListener(EVENT, callback)
  window.addEventListener("storage", onStorage)

  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener("storage", onStorage)
  }
}

export function getCompareIds(): string[] {
  return parseCompareIds(getCompareSnapshot())
}

export function toggleCompareId(id: string): boolean {
  const value = id.trim()
  if (!value || value.length > 150) return false

  const current = getCompareIds()

  const next = current.includes(value)
    ? current.filter((item) => item !== value)
    : current.length < LIMIT
      ? [...current, value]
      : null

  if (!next) return false

  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(EVENT))
    return true
  } catch {
    return false
  }
}
