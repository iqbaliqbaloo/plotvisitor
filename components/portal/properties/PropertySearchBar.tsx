import Link from "next/link"
import { Search } from "lucide-react"

const PropertySearchBar = () => {
  return (
    <Link
      href="/portal/properties/search"
      className="flex h-11 w-full items-center gap-2 rounded-full border border-border bg-card px-4 text-sm text-muted-foreground shadow-xs transition-colors hover:border-gold"
    >
      <Search className="size-4 shrink-0" />
      Search by title or type
    </Link>
  )
}

export default PropertySearchBar
