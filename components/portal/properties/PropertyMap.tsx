import { MapPin } from "lucide-react"

interface PropertyMapProps {
  coordinates: { lat: number; lng: number }
  location: string
}

const PropertyMap = ({ coordinates, location }: PropertyMapProps) => {
  const src = `https://maps.google.com/maps?q=${coordinates.lat},${coordinates.lng}&z=15&output=embed`

  return (
    <div className="flex flex-col gap-2">
      <h2 className="flex items-center gap-1.5 text-base font-bold text-foreground">
        <MapPin className="size-4" />
        Location
      </h2>
      <div className="overflow-hidden rounded-2xl border border-border">
        <iframe
          src={src}
          title={`Map showing location of ${location}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-64 w-full border-0 md:h-80"
        />
      </div>
    </div>
  )
}

export default PropertyMap
