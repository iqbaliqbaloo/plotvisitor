"use client"

import { Building2, X } from "lucide-react"

import { propertyCities } from "@/lib/data/properties"
import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const cityNames = propertyCities.filter((city) => city !== "All Cities")

interface CitySelectorProps {
  value: string | null
  onChange: (value: string | null) => void
}

const CitySelector = ({ value, onChange }: CitySelectorProps) => {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full py-1.5 pr-1.5 pl-3 text-sm font-medium transition-colors",
        value ? "bg-muted text-foreground" : "text-muted-foreground"
      )}
    >
      <Select
        value={value}
        onValueChange={(newValue) => onChange(newValue)}
      >
        <SelectTrigger className="h-auto w-fit gap-1 border-0 bg-transparent p-0 shadow-none hover:bg-transparent">
          <Building2 className="size-4 shrink-0" />
          <SelectValue placeholder="City" />
        </SelectTrigger>
        <SelectContent align="end">
          {cityNames.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Clear city filter"
          className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-border hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}

export default CitySelector
