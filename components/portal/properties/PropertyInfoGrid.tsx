import type { LucideIcon } from "lucide-react"
import { Bath, BedDouble, Building2, Car, Layers3, Ruler } from "lucide-react"

import type { Property } from "@/lib/data/properties"

interface InfoItem {
  label: string
  value: string
  icon: LucideIcon
}

interface PropertyInfoGridProps {
  property: Property
}

const PropertyInfoGrid = ({ property }: PropertyInfoGridProps) => {
  const items: InfoItem[] = [
    { label: "Area", value: property.area, icon: Ruler },
    { label: "Bedrooms", value: String(property.bedrooms), icon: BedDouble },
    { label: "Bathrooms", value: String(property.bathrooms), icon: Bath },
    { label: "Type", value: property.type, icon: Building2 },
    { label: "Parking", value: property.parking, icon: Car },
    { label: "Floor", value: property.floor, icon: Layers3 },
  ]

  return (
    <div className="grid grid-cols-3 gap-6 rounded-2xl border border-border bg-card p-4">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.label}
            className="flex flex-col items-center gap-1 text-center"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-muted">
              <Icon className="size-5 text-foreground" />
            </div>
            <span className="text-xs text-muted-foreground">{item.label}</span>
            <span className="text-sm font-semibold text-foreground">
              {item.value}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default PropertyInfoGrid
