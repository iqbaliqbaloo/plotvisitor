import Link from "next/link"

interface PortalSectionHeaderProps {
  title: string
  href?: string
}

const PortalSectionHeader = ({ title, href }: PortalSectionHeaderProps) => {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {href && (
        <Link
          href={href}
          className="text-sm font-semibold text-primary hover:underline"
        >
          View all
        </Link>
      )}
    </div>
  )
}

export default PortalSectionHeader
