import { Check } from "lucide-react"

interface ProjectFeaturesProps {
  features: string[]
}

const ProjectFeatures = ({ features }: ProjectFeaturesProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-base font-bold text-foreground">Features</h2>
      <div className="flex flex-wrap gap-2">
        {features.map((feature) => (
          <span
            key={feature}
            className="flex items-center gap-1.5 rounded-full border border-foreground/50 bg-card px-3.5 py-2 text-sm font-medium text-foreground"
          >
            <Check className="size-3.5" />
            {feature}
          </span>
        ))}
      </div>
    </div>
  )
}

export default ProjectFeatures
