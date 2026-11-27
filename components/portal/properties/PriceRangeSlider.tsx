"use client"

import { Minus, Plus } from "lucide-react"

import { Slider } from "@/components/ui/slider"

const MIN_PRICE_CRORE = 0
const MAX_PRICE_CRORE = 100
const STEP = 5

const formatCrore = (value: number) => (value % 1 === 0 ? value.toFixed(0) : value.toFixed(1))

interface PriceRangeSliderProps {
  value: number
  onChange: (value: number) => void
}

const PriceRangeSlider = ({ value, onChange }: PriceRangeSliderProps) => {
  const clamp = (next: number) =>
    Math.min(MAX_PRICE_CRORE, Math.max(MIN_PRICE_CRORE, next))

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm text-muted-foreground">
        {MIN_PRICE_CRORE} — {formatCrore(MAX_PRICE_CRORE)}.0 Crores
      </span>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onChange(clamp(value - STEP))}
          aria-label="Decrease maximum price"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-gold"
        >
          <Minus className="size-4" />
        </button>
        <span className="text-sm font-medium text-foreground">
          Up to {formatCrore(value)}.0 Crore{value === 1 ? "" : "s"}
        </span>
        <button
          type="button"
          onClick={() => onChange(clamp(value + STEP))}
          aria-label="Increase maximum price"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-gold"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <Slider
        min={MIN_PRICE_CRORE}
        max={MAX_PRICE_CRORE}
        step={STEP}
        value={[value]}
        onValueChange={(newValue) => {
          const next = Array.isArray(newValue) ? newValue[0] : newValue
          onChange(next)
        }}
      />
    </div>
  )
}

export default PriceRangeSlider
