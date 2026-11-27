import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface FilterPillProps {
  label: string
  active: boolean
  onClick: () => void
}

const FilterPill = ({ label, active, onClick }: FilterPillProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
        active
          ? "border-foreground/50 bg-card text-foreground"
          : "border-border bg-card text-muted-foreground hover:border-gold"
      )}
    >
      {active && <Check className="size-3.5" />}
      {label}
    </button>
  )
}

export default FilterPill
