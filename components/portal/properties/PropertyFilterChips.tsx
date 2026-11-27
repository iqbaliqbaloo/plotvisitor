"use client"

import type { LucideIcon } from "lucide-react"
import { Building, Building2, Home, KeyRound, LayoutGrid } from "lucide-react"

import { propertyFilters, type PropertyFilter } from "@/lib/data/properties"
import { cn } from "@/lib/utils"

const filterIcons: Record<PropertyFilter, LucideIcon> = {
  All: LayoutGrid,
  Sale: Home,
  Rent: KeyRound,
  House: Home,
  Apartment: Building,
  Commercial: Building2,
}

interface PropertyFilterChipsProps {
  value: PropertyFilter
  onChange: (value: PropertyFilter) => void
}

const PropertyFilterChips = ({ value, onChange }: PropertyFilterChipsProps) => {
  return (
    <div className="flex w-full gap-2 overflow-x-auto">
      {propertyFilters.map((filter) => {
        const Icon = filterIcons[filter]
        const isActive = value === filter

        return (
          <button
            key={filter}
            type="button"
            onClick={() => onChange(filter)}
            aria-pressed={isActive}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-gold"
            )}
          >
            <Icon className="size-4" />
            {filter}
          </button>
        )
      })}
    </div>
  )
}

export default PropertyFilterChips
