import type { ReactNode } from "react"
import { Home } from "lucide-react"

import { cn } from "@/lib/utils"
import Image from "next/image"

interface PropertyThumbnailProps {
  className?: string
  children?: ReactNode
  src?: string
  loading?: "lazy" | "eager"
}

const PropertyThumbnail = ({ className, children, src, loading = "lazy" }: PropertyThumbnailProps) => {
  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden bg-linear-to-br from-primary/10 via-muted to-gold/15 animate-in",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt="Property Image"
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
          loading={loading}
          className="object-cover"
        />
      ) : (
        <Home className="size-10 text-primary/30" />
      )}
      {children}
    </div>
  )
}

export default PropertyThumbnail
