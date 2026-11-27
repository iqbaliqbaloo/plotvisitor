/* PV_DC_DROPDOWNS_V3 */
"use client"

import { useState } from "react"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import { PUNJAB_DISTRICTS, PUNJAB_DISTRICT_TEHSILS } from "@/lib/punjab-dc-districts"
import OfficialDCField from "@/components/tools/OfficialDCField"
import { ArrowLeft, ArrowRight, Calculator, ExternalLink } from "lucide-react"

type LandType = "urban" | "rural"
type Classification = "Residential" | "Commercial" | "Other"

const officialUrl = "https://www.punjab-zameen.gov.pk/dcValuationInfo"

const money = (value: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 2,
  }).format(value)

export default function DCRateCalculator() {
  const [step, setStep] = useState(1)
  const [landType, setLandType] = useState<LandType>("urban")
  const [district, setDistrict] = useState("")
  const [tehsil, setTehsil] = useState("")
  const [revenueCircle, setRevenueCircle] = useState("")
  const [propertyArea, setPropertyArea] = useState("")
  const [classification, setClassification] =
    useState<Classification>("Residential")
  const [location, setLocation] = useState("")
  const [floor, setFloor] = useState("")
  const [area, setArea] = useState("")
  const [rate, setRate] = useState("")
  const [verified, setVerified] = useState(false)
  const [showResult, setShowResult] = useState(false)

  const unit = landType === "urban" ? "Marla" : "Acre"
  const quantity = Number(area)
  const rateNumber = Number(rate)
  const value = quantity * rateNumber

  const locationReady = Boolean(
    district.trim() &&
    tehsil.trim() &&
    revenueCircle.trim() &&
    propertyArea.trim()
  )

  const propertyReady = Boolean(location.trim())

  const canCalculate =
    Number.isFinite(quantity) &&
    quantity > 0 &&
    Number.isFinite(rateNumber) &&
    rateNumber > 0 && Number.isFinite(value) && value > 0 && locationReady && propertyReady &&
    verified

  function next() {
    if (step === 1 && !locationReady) return
    if (step === 2 && !propertyReady) return
    setShowResult(false)
    setStep((current) => Math.min(3, current + 1))
  }

  const field =
    "min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-[#102B4D] outline-none focus:border-[#C99D32] focus:ring-2 focus:ring-[#C99D32]/15"

  const label = "mb-1.5 block text-sm font-semibold text-[#102B4D]"

  return (
    <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] pb-24 text-[#102B4D]">
      <div className="mx-auto max-w-7xl px-4 pt-5 pb-8 sm:px-6">
    <PropertyToolHeader
        title="Punjab DC Rate Calculator"
        description="Calculate indicative land valuation using your verified government rate."
    />
</div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <section className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-8">
          <div className="mb-9 grid grid-cols-3 gap-2">
            {["Location", "Property Type", "Area Size"].map((name, index) => {
              const number = index + 1
              const active = number <= step

              return (
                <div key={name} className="flex flex-col items-center gap-2 text-center">
                  <span
                    className={`flex size-10 items-center justify-center rounded-full border-2 font-bold ${
                      active
                        ? "border-[#102B4D] bg-[#102B4D] text-white"
                        : "border-slate-300 text-slate-500"
                    }`}
                  >
                    {number}
                  </span>
                  <span className={`text-xs sm:text-sm ${
                    step === number ? "font-bold" : "text-slate-500"
                  }`}>
                    {name}
                  </span>
                </div>
              )
            })}
          </div>

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">1. Property Location</h2>

              <div>
                <label className={label}>Land Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {(["urban", "rural"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setLandType(type); setRevenueCircle(""); setPropertyArea(""); setLocation(""); setFloor(""); setArea(""); setShowResult(false)
                        setRate("")
                        setVerified(false)
                      }}
                      className={`min-h-12 rounded-xl border px-4 font-semibold capitalize ${
                        landType === type
                          ? "border-[#C99D32] bg-[#FFF6DD]"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dc-district" className={label}>District</label>
                  <select id="dc-district" className={field} value={district}
  onChange={(e) => {
    setDistrict(e.target.value)
    setTehsil("")
    setRevenueCircle("")
    setPropertyArea("")
    setLocation("")
    setFloor("")
    setRate("")
    setVerified(false)
    setShowResult(false)
  }}>
  <option value="">Select District</option>
  {PUNJAB_DISTRICTS.map((name) => (
    <option key={name} value={name}>{name}</option>
  ))}
</select>
                </div>

                <div>
                  <label htmlFor="dc-tehsil" className={label}>Tehsil</label>
                  <select id="dc-tehsil" className={field} value={tehsil}
  disabled={!district}
  onChange={(e) => {
    setTehsil(e.target.value)
    setRevenueCircle("")
    setPropertyArea("")
    setLocation("")
    setFloor("")
    setRate("")
    setVerified(false)
    setShowResult(false)
  }}>
  <option value="">Select Tehsil</option>
  {(PUNJAB_DISTRICT_TEHSILS[district] || []).map((name) => (
    <option key={name} value={name}>{name}</option>
  ))}
  {district && (
    <option value="Other (official record)">
      Other (official record)
    </option>
  )}
</select>
                </div>

                <div>
                  <label htmlFor="dc-circle" className={label}>
                    {landType === "urban" ? "Revenue Circle" : "Mouza / Revenue Area"}
                  </label>
                  <OfficialDCField key={`circle-${district}-${tehsil}`} name="Revenue Circle / Mouza" value={revenueCircle} onChange={(v) => { setRevenueCircle(v); setPropertyArea(""); setRate(""); setVerified(false); setShowResult(false) }} />
                </div>

                <div>
                  <label htmlFor="dc-area-name" className={label}>Property Area</label>
                  <OfficialDCField key={`area-${district}-${tehsil}-${revenueCircle}`} name="Property Area" value={propertyArea} onChange={(v) => { setPropertyArea(v); setRate(""); setVerified(false); setShowResult(false) }} />
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-500">
                These are text inputs until verified government location
                records can be connected. Use names exactly as shown
                in the official portal.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">2. Property Type</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dc-class" className={label}>Land Classification</label>
                  <select id="dc-class" className={field} value={classification}
                    onChange={(e) => { setClassification(e.target.value as Classification); setRate(""); setVerified(false); setShowResult(false) }}>
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dc-location" className={label}>Location</label>
                  <OfficialDCField key={`location-${district}-${tehsil}`} name="Location Category" value={location} onChange={(v) => { setLocation(v); setRate(""); setVerified(false); setShowResult(false) }} />
                </div>
              </div>

              <div>
                <label htmlFor="dc-floor" className={label}>
                  Floor (if applicable)
                </label>
                <OfficialDCField key={`floor-${district}-${tehsil}`} name="Floor" value={floor} onChange={(v) => { setFloor(v); setRate(""); setVerified(false); setShowResult(false) }} allowNotApplicable />
              </div>

              <p className="text-xs leading-5 text-slate-500">
                Classification, location and floor must match the
                government rate record. This calculator does not apply
                unverified floor or structure multipliers.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold">3. Area Size & Official Rate</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="dc-land-area" className={label}>
                    Land Area ({unit})
                  </label>
                  <input id="dc-land-area" type="number" min="0.000001"
                    step="any" className={field} value={area}
                    onChange={(e) => { setArea(e.target.value); setShowResult(false) }}
                    placeholder={`Enter land area in ${unit}`} />
                </div>

                <div>
                  <label htmlFor="dc-official-rate" className={label}>
                    Verified DC Rate (PKR per {unit})
                  </label>
                  <input id="dc-official-rate" type="number" min="0.01"
                    step="any" className={field} value={rate}
                    onChange={(e) => {
                      setRate(e.target.value)
                      setVerified(false)
                      setShowResult(false)
                    }}
                    placeholder="Enter the government-notified rate" />
                </div>
              </div>

              <div className="rounded-xl border border-[#E9D7AB] bg-[#FFF9E9] p-4">
                <p className="text-sm font-semibold">
                  Official rate required
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-700">
                  Look up the rate for the exact location, classification,
                  floor (if relevant), and valuation period in the Punjab
                  government system. Do not enter a market selling price.
                </p>
                <a href={officialUrl} target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#102B4D] underline">
                  Open Punjab Government DC Valuation
                  <ExternalLink size={15} />
                </a>
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
                <input type="checkbox" checked={verified}
                  onChange={(e) => {
                    setVerified(e.target.checked)
                    setShowResult(false)
                  }}
                  className="mt-1 size-4 accent-[#102B4D]" />
                <span>
                  I have checked that the entered rate, unit,
                  location and classification match an official
                  government valuation record.
                </span>
              </label>
            </div>
          )}

          <div className="mt-8 grid grid-cols-2 gap-3">
            <button type="button"
              onClick={() => {
                setShowResult(false)
                setStep((current) => Math.max(1, current - 1))
              }}
              disabled={step === 1}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#102B4D] font-semibold disabled:cursor-not-allowed disabled:opacity-40">
              <ArrowLeft size={16} /> Previous
            </button>

            {step < 3 ? (
              <button type="button" onClick={next}
                disabled={step === 1 ? !locationReady : !propertyReady}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button"
                disabled={!canCalculate}
                onClick={() => setShowResult(true)}
                className="min-h-12 rounded-xl bg-[#102B4D] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">
                Calculate DC Value
              </button>
            )}
          </div>

          {showResult && canCalculate && (
            <section aria-live="polite" className="mt-8 rounded-xl border border-[#D5A52A] bg-[#FFF9EA] p-5">
              <p className="text-sm font-semibold">Calculated DC Land Value</p>
              <p className="mt-2 break-words text-2xl font-extrabold sm:text-3xl">
                {money(value)}
              </p>
              <p className="mt-3 text-sm">
                {area} {unit} × {money(rateNumber)} per {unit}
              </p>
              <div className="mt-4 space-y-1 text-xs text-slate-600">
                <p>District: {district} · Tehsil: {tehsil}</p>
                <p>Location: {propertyArea} · {location}</p>
                <p>Classification: {classification}</p>
                {floor && <p>Floor selection: {floor}</p>}
              </div>
              <p className="mt-4 text-xs leading-6 text-slate-700">
                This is an arithmetic calculation based on a
                user-entered rate. It is not an independently verified
                government valuation, stamp duty calculation, or
                confirmation of property market value.
                Additional official structure/floor adjustments and
                transaction charges are not included.
              </p>
            </section>
          )}
        </section>
      </div>
    </main>
  )
}