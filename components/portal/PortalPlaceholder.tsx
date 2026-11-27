import { Construction } from "lucide-react"

interface PortalPlaceholderProps {
  title: string
}

const PortalPlaceholder = ({ title }: PortalPlaceholderProps) => {
  return (
    <div className="flex min-h-[50vh] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border text-center">
      <Construction className="size-8 text-muted-foreground" />
      <h1 className="text-xl font-bold text-foreground">{title}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        This section is under construction. Check back soon.
      </p>
    </div>
  )
}

export default PortalPlaceholder
