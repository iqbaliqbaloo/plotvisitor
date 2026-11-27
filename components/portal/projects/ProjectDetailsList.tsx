import type { LucideIcon } from "lucide-react"
import { Banknote, Building2, MapPin, Landmark } from "lucide-react"

import type { Project } from "@/lib/data/projects"
import { formatPriceRangeLacs } from "@/lib/property-utils"

interface DetailRow {
  label: string
  value: string
  icon: LucideIcon
}

interface ProjectDetailsListProps {
  project: Project
}

const ProjectDetailsList = ({ project }: ProjectDetailsListProps) => {
  const rows: DetailRow[] = [
    { label: "Type", value: project.type, icon: Building2 },
    { label: "City", value: project.city, icon: Landmark },
    { label: "Area", value: project.area, icon: MapPin },
    {
      label: "Price",
      value: formatPriceRangeLacs(project.priceMinLacs, project.priceMaxLacs),
      icon: Banknote,
    },
  ]

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-base font-bold text-foreground">Project Details</h2>
      <div className="flex flex-col gap-4">
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <div key={row.label} className="flex items-center gap-3">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                <Icon className="size-5 text-foreground" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">
                  {row.label}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {row.value}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ProjectDetailsList
