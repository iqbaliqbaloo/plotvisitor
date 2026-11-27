import type { LucideIcon } from "lucide-react"
import { LayoutGrid, LayoutList } from "lucide-react"

import { cn } from "@/lib/utils"

export type ViewMode = "grid" | "list"

interface ViewToggleProps {
  value: ViewMode
  onChange: (value: ViewMode) => void
}

const options: {
  value: ViewMode
  icon: LucideIcon
  label: string
}[] = [
  {
    value: "list",
    icon: LayoutList,
    label: "List view",
  },
  {
    value: "grid",
    icon: LayoutGrid,
    label: "Grid view",
  },
]

const ViewToggle = ({
  value,
  onChange,
}: ViewToggleProps) => {
  return (
    <div className="flex items-center rounded-lg border border-border bg-card p-1">
      {options.map((option) => {
        const Icon = option.icon
        const active = value === option.value

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-label={option.label}
            aria-pressed={active}
            className={cn(
              "flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground",
              active &&
                "bg-primary text-primary-foreground hover:text-primary-foreground"
            )}
          >
            <Icon className="size-4" />
          </button>
        )
      })}
    </div>
  )
}

export default ViewToggle