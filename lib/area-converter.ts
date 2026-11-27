export const MARLA_STANDARDS = [225, 250, 272.25] as const

export type MarlaStandard = (typeof MARLA_STANDARDS)[number]

export const AREA_UNITS = [
  { value: "marla", label: "Marla", short: "Marla" },
  { value: "kanal", label: "Kanal", short: "Kanal" },
  { value: "sqft", label: "Square Feet", short: "sq ft" },
  { value: "sqyd", label: "Square Yards (Gaj)", short: "sq yd" },
  { value: "sqm", label: "Square Meters", short: "sq m" },
  { value: "acre", label: "Acre", short: "Acre" },
  { value: "hectare", label: "Hectare", short: "ha" },
  { value: "sqin", label: "Square Inches", short: "sq in" },
  { value: "sqkm", label: "Square Kilometers", short: "sq km" },
] as const

export type AreaUnit = (typeof AREA_UNITS)[number]["value"]

export const DEFAULT_MARLA_STANDARD: MarlaStandard = 225

export function getAreaFactors(
  standard: MarlaStandard = DEFAULT_MARLA_STANDARD
): Record<AreaUnit, number> {
  return {
    marla: standard,
    kanal: standard * 20,
    sqft: 1,
    sqyd: 9,
    sqm: 1 / 0.09290304,
    acre: 43560,
    hectare: 10000 / 0.09290304,
    sqin: 1 / 144,
    sqkm: 1000000 / 0.09290304,
  }
}

export function convertArea(
  amount: number,
  from: AreaUnit,
  to: AreaUnit,
  standard: MarlaStandard = DEFAULT_MARLA_STANDARD
): number | null {
  if (!Number.isFinite(amount) || amount < 0) {
    return null
  }

  if (!MARLA_STANDARDS.includes(standard)) {
    return null
  }

  const factors = getAreaFactors(standard)

  const fromFactor = factors[from]
  const toFactor = factors[to]

  if (
    !Number.isFinite(fromFactor) ||
    !Number.isFinite(toFactor) ||
    toFactor <= 0
  ) {
    return null
  }

  const result = amount * (fromFactor / toFactor)

  return Number.isFinite(result) ? result : null
}

export function formatArea(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return ""
  }

  if (value !== 0 && Math.abs(value) < 0.000001) {
    return value.toExponential(6)
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 6,
  }).format(value)
}

export function parseAreaInput(value: string): number | null {
  const cleaned = value.trim()

  if (cleaned === "") return null

  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) {
    return null
  }

  const number = Number(cleaned)

  return Number.isFinite(number) && number >= 0
    ? number
    : null
}

export function getAreaUnitLabel(unit: AreaUnit): string {
  return AREA_UNITS.find((item) => item.value === unit)?.label ?? unit
}

export function getMarlaConversionTable(
  standard: MarlaStandard = DEFAULT_MARLA_STANDARD
) {
  return Array.from({ length: 20 }, (_, index) => {
    const marla = index + 1

    return {
      marla,
      kanal: convertArea(marla, "marla", "kanal", standard),
      sqft: convertArea(marla, "marla", "sqft", standard),
      sqyd: convertArea(marla, "marla", "sqyd", standard),
      sqm: convertArea(marla, "marla", "sqm", standard),
      acre: convertArea(marla, "marla", "acre", standard),
    }
  })
}