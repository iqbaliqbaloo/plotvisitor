"use client"

import LocationPicker, {
  type PropertyCoordinates,
} from "@/components/short-stay/LocationPicker"
import { CheckCircle2, MapPin, ShieldCheck } from "lucide-react"

export type SmartLocation = {
  city: string
  area: string
  address: string
  unit: string
  coordinates: PropertyCoordinates | null
}

export const emptySmartLocation: SmartLocation = {
  city: "",
  area: "",
  address: "",
  unit: "",
  coordinates: null,
}

export function restoreSmartLocation(value: unknown): SmartLocation {
  if (!value || typeof value !== "object") {
    return { ...emptySmartLocation }
  }

  const data = value as Record<string, unknown>
  const point = data.coordinates
  let coordinates: PropertyCoordinates | null = null

  if (point && typeof point === "object") {
    const p = point as Record<string, unknown>
    if (
      typeof p.lat === "number" &&
      typeof p.lng === "number" &&
      Number.isFinite(p.lat) &&
      Number.isFinite(p.lng) &&
      p.lat >= -90 &&
      p.lat <= 90 &&
      p.lng >= -180 &&
      p.lng <= 180
    ) {
      coordinates = { lat: p.lat, lng: p.lng }
    }
  }

  return {
    city: typeof data.city === "string" ? data.city : "",
    area: typeof data.area === "string" ? data.area : "",
    address: typeof data.address === "string" ? data.address : "",
    unit: typeof data.unit === "string" ? data.unit : "",
    coordinates,
  }
}

type Props = {
  value: SmartLocation
  onChange: (value: SmartLocation) => void
}

const inputStyle =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-[#102B4D] outline-none focus:border-[#B58A2A]"

export default function SmartLocationStep({ value, onChange }: Props) {
  function update(patch: Partial<SmartLocation>) {
    onChange({ ...value, ...patch })
  }

  const hasRequiredDetails =
    value.city.trim().length >= 2 &&
    value.area.trim().length >= 2 &&
    value.address.trim().length >= 5

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#102B4D] md:text-3xl">
          Where is your place located?
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Find your accommodation on Google Maps or enter the
          address manually. You can edit any automatically filled detail.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <MapPin className="size-5 text-[#B58A2A]" />
          <h2 className="text-lg font-bold text-[#102B4D]">
            Find your location
          </h2>
        </div>

        <LocationPicker
          position={value.coordinates}
          onChange={(coordinates) => {
            update({
              coordinates,
              address: "",
              city: "",
              area: "",
            })
          }}
          onAddressChange={(address, city, area) => {
            onChange({
              ...value,
              address,
              city,
              area,
            })
          }}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-[#102B4D]">
            Confirm your property address
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Google may not identify your house or unit number.
            Please check the address before continuing.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-[#102B4D]">
            Country
            <input
              readOnly
              value="Pakistan"
              className={`${inputStyle} bg-slate-50`}
            />
          </label>

          <label className="block text-sm font-semibold text-[#102B4D]">
            City *
            <input
              value={value.city}
              maxLength={80}
              onChange={(event) => update({ city: event.target.value })}
              placeholder="Lahore, Islamabad, Karachi..."
              className={inputStyle}
            />
          </label>

          <label className="block text-sm font-semibold text-[#102B4D]">
            Area / housing society *
            <input
              value={value.area}
              maxLength={100}
              onChange={(event) => update({ area: event.target.value })}
              placeholder="DHA Phase 6, Bahria Town..."
              className={inputStyle}
            />
          </label>

          <label className="block text-sm font-semibold text-[#102B4D]">
            Floor / apartment / unit
            <input
              value={value.unit}
              maxLength={100}
              onChange={(event) => update({ unit: event.target.value })}
              placeholder="Flat 501, 5th floor..."
              className={inputStyle}
            />
          </label>
        </div>

        <label className="block text-sm font-semibold text-[#102B4D]">
          Complete street address *
          <textarea
            rows={3}
            value={value.address}
            maxLength={300}
            onChange={(event) => update({ address: event.target.value })}
            placeholder="House number, street, block, building..."
            className={inputStyle}
          />
        </label>

        {value.coordinates && (
          <div className="rounded-xl bg-[#FFF8E8] p-3 text-xs text-[#102B4D]">
            <p className="font-semibold">Selected map coordinates</p>
            <p className="mt-1">
              {value.coordinates.lat.toFixed(6)},
              {" "}
              {value.coordinates.lng.toFixed(6)}
            </p>
          </div>
        )}

        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
            hasRequiredDetails
              ? "bg-green-50 text-green-800"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          <CheckCircle2 className="size-4 shrink-0" />
          {hasRequiredDetails
            ? "Required address fields completed. Your details are saved automatically."
            : "Enter city, area and street address. Map selection is recommended."}
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#B58A2A]" />
        <div>
          <p className="text-sm font-bold text-[#102B4D]">
            Your exact address must stay private
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            The future guest listing should display only an approximate
            area. Precise address access will be controlled by the
            booking system and Firebase security rules.
          </p>
        </div>
      </section>
    </div>
  )
}