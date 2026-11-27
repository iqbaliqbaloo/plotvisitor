"use client"

import { Search } from "lucide-react"

import CitySelector from "@/components/portal/properties/CitySelector"

interface PropertySearchFieldProps {
  query: string
  onQueryChange: (value: string) => void
  city: string | null
  onCityChange: (value: string | null) => void
}

const PropertySearchField = ({
  query,
  onQueryChange,
  city,
  onCityChange,
}: PropertySearchFieldProps) => {
  return (
    <div className="flex h-12 w-full items-center gap-2 rounded-full border border-border bg-card pr-1.5 pl-4 shadow-xs transition-colors focus-within:border-gold">
      <Search className="size-4 shrink-0 text-muted-foreground" />
      <input
        type="text"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search by title or type"
        className="h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div className="h-6 w-px bg-border" />
      <CitySelector value={city} onChange={onCityChange} />
    </div>
  )
}

export default PropertySearchField
