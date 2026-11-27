export function parseLocalDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

export function formatDisplayDate(iso: string): string {
  return parseLocalDate(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function getMonthName(iso: string): string {
  return parseLocalDate(iso).toLocaleDateString("en-US", { month: "long" })
}

export function getYear(iso: string): string {
  return parseLocalDate(iso).getFullYear().toString()
}
