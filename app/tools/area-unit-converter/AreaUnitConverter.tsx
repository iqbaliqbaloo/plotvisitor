"use client"

import { useState } from "react"
import Link from "next/link"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import {
  ArrowLeft,
  ArrowLeftRight,
  RotateCcw,
  Copy,
  Check,
  Info,
  ArrowRight,
} from "lucide-react"

import PlannedToolIcon from "@/components/tools/PlannedToolIcon"

import {
  AREA_UNITS,
  MARLA_STANDARDS,
  DEFAULT_MARLA_STANDARD,
  convertArea,
  formatArea,
  parseAreaInput,
  getAreaUnitLabel,
  getMarlaConversionTable,
  type AreaUnit,
  type MarlaStandard,
} from "@/lib/area-converter"

const popularConversions: {
  from: AreaUnit
  to: AreaUnit
  label: string
}[] = [
  { from: "marla", to: "sqft", label: "Marla to Square Feet" },
  { from: "kanal", to: "marla", label: "Kanal to Marla" },
  { from: "sqft", to: "marla", label: "Square Feet to Marla" },
  { from: "sqyd", to: "marla", label: "Square Yards to Marla" },
  { from: "acre", to: "kanal", label: "Acre to Kanal" },
  { from: "sqm", to: "sqft", label: "Square Meters to Square Feet" },
  { from: "marla", to: "sqyd", label: "Marla to Square Yards" },
  { from: "kanal", to: "sqft", label: "Kanal to Square Feet" },
]

const faqs = [
  {
    question: "How many square feet are in one Marla?",
    answer: "One Marla can equal 225, 250 or 272.25 square feet, depending on the measurement standard used. Always confirm the applicable standard with your housing society or property documents.",
  },
  {
    question: "How many Marla are in one Kanal?",
    answer: "One Kanal contains 20 Marla under the supported measurement standards. Its square-foot area depends on the selected Marla size.",
  },
  {
    question: "How many square feet are in one Acre?",
    answer: "One Acre equals 43,560 square feet, regardless of the selected Marla standard.",
  },
  {
    question: "Why are there different Marla sizes in Pakistan?",
    answer: "Property measurement conventions can differ between regions, housing societies and land records. Selecting the correct standard helps avoid incorrect area calculations.",
  },
  {
    question: "How many square feet are in one Square Yard?",
    answer: "One Square Yard, also commonly called a Gaj in property measurements, equals nine square feet.",
  },
  {
    question: "Is this area converter free?",
    answer: "Yes. Plot Visitor's Area Unit Converter is free to use and does not require registration.",
  },
]

function editableNumber(value: number | null): string {
  if (value === null) return ""

  return new Intl.NumberFormat("en-US", {
    useGrouping: false,
    maximumSignificantDigits: 15,
  }).format(value)
}

export default function AreaUnitConverter() {
  const [standard, setStandard] =
    useState<MarlaStandard>(DEFAULT_MARLA_STANDARD)

  const [from, setFrom] = useState<AreaUnit>("marla")
  const [to, setTo] = useState<AreaUnit>("sqft")
  const [amount, setAmount] = useState("1")
  const [activeSide, setActiveSide] = useState<"from" | "to">("from")
  const [copyStatus, setCopyStatus] =
    useState<"idle" | "copied" | "failed">("idle")

  const parsed = parseAreaInput(amount)

  const calculated = parsed === null
    ? null
    : activeSide === "from"
      ? convertArea(parsed, from, to, standard)
      : convertArea(parsed, to, from, standard)

  const fromValue = activeSide === "from"
    ? amount
    : editableNumber(calculated)

  const toValue = activeSide === "to"
    ? amount
    : editableNumber(calculated)

  const resultFrom = activeSide === "from" ? parsed : calculated
  const resultTo = activeSide === "to" ? parsed : calculated

  const valid = resultFrom !== null && resultTo !== null

  const table = getMarlaConversionTable(standard)

  const resultText = valid
    ? `${formatArea(resultFrom)} ${getAreaUnitLabel(from)} = ${formatArea(resultTo)} ${getAreaUnitLabel(to)}`
    : ""

  function updateAmount(value: string, side: "from" | "to") {
    setActiveSide(side)
    setAmount(value)
    setCopyStatus("idle")
  }

  function swap() {
    setFrom(to)
    setTo(from)
    setActiveSide(activeSide === "from" ? "to" : "from")
    setCopyStatus("idle")
  }

  function reset() {
    setStandard(DEFAULT_MARLA_STANDARD)
    setFrom("marla")
    setTo("sqft")
    setAmount("1")
    setActiveSide("from")
    setCopyStatus("idle")
  }

  async function copyResult() {
    if (!valid) return

    try {
      await navigator.clipboard.writeText(
        `${resultText} (${standard} sq ft per Marla)`
      )
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  const field =
    "min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#102B4D] outline-none focus:border-[#D5A52A] focus:ring-2 focus:ring-[#D5A52A]/20"

  const card =
    "rounded-2xl border border-[#E0E6EF] bg-white p-4 shadow-sm sm:p-7"

  return (
    <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] pb-24 text-[#102B4D]">

      {/* HERO */}
      <div className="mx-auto max-w-7xl px-4 pt-5 pb-8 sm:px-6">
    <PropertyToolHeader
        title="Area Unit Converter"
        description="Convert Marla, Kanal, square feet and other area measurements instantly."
    />
</div>

      <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6">

        {/* MAIN CONVERTER */}
        <section className="relative rounded-2xl border border-[#E0E6EF] bg-white p-4 shadow-xl sm:p-8">

          <fieldset>
            <legend className="mb-3 text-base font-bold">
              Select Marla Size
            </legend>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {MARLA_STANDARDS.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={standard === size}
                  onClick={() => {
                    setStandard(size)
                    setCopyStatus("idle")
                  }}
                  className={`min-h-14 rounded-xl border px-2 py-3 text-xs font-bold transition-colors sm:text-sm ${
                    standard === size
                      ? "border-[#D5A52A] bg-[#FFF6DD] text-[#102B4D]"
                      : "border-slate-200 bg-white hover:border-[#D5A52A]"
                  }`}
                >
                  {size} sq. ft.
                </button>
              ))}
            </div>
          </fieldset>

          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500">
            <Info className="mt-0.5 size-4 shrink-0" />
            Select the Marla size used in your society or property documents.
          </p>

          {/* CONVERSION INPUTS */}
          <div className="mt-7 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">

            <div className="min-w-0 space-y-2">
              <label htmlFor="area-from-unit" className="block text-sm font-bold">
                Convert From
              </label>

              <select
                id="area-from-unit"
                className={field}
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value as AreaUnit)
                  setCopyStatus("idle")
                }}
              >
                {AREA_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>

              <input
                aria-label="Area to convert from"
                type="text"
                inputMode="decimal"
                value={fromValue}
                placeholder="Enter area"
                onChange={(e) => updateAmount(e.target.value, "from")}
                className={`${field} text-xl font-bold`}
              />
            </div>

            <button
              type="button"
              aria-label="Swap conversion units"
              title="Swap units"
              onClick={swap}
              className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#102B4D] text-white transition-colors hover:bg-[#1B416B] sm:mt-6"
            >
              <ArrowLeftRight className="size-5 rotate-90 sm:rotate-0" />
            </button>

            <div className="min-w-0 space-y-2">
              <label htmlFor="area-to-unit" className="block text-sm font-bold">
                Convert To
              </label>

              <select
                id="area-to-unit"
                className={field}
                value={to}
                onChange={(e) => {
                  setTo(e.target.value as AreaUnit)
                  setCopyStatus("idle")
                }}
              >
                {AREA_UNITS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>

              <input
                aria-label="Converted area"
                type="text"
                inputMode="decimal"
                value={toValue}
                placeholder="Enter area"
                onChange={(e) => updateAmount(e.target.value, "to")}
                className={`${field} text-xl font-bold`}
              />
            </div>
          </div>

          {!valid && amount.trim() !== "" && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              Enter a valid non-negative area within the supported numeric range.
            </p>
          )}

          {/* RESULT */}
          <div
            aria-live="polite"
            className="mt-6 rounded-2xl border border-[#E9D7AB] bg-[#FFF9E9] px-4 py-6 text-center"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[#98701C]">
              Conversion Result
            </p>

            <p className="mt-3 break-words text-2xl font-extrabold sm:text-3xl">
              {valid ? resultText : "Enter a valid area"}
            </p>

            <p className="mt-2 text-xs leading-5 text-slate-600">
              Based on {standard} square feet per Marla
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={reset}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#102B4D] px-3 text-sm font-semibold transition-colors hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="button"
              disabled={!valid}
              onClick={copyResult}
              className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-3 text-sm font-semibold text-white transition-colors hover:bg-[#1B416B] disabled:opacity-40"
            >
              {copyStatus === "copied" ? <Check size={16} /> : <Copy size={16} />}
              {copyStatus === "copied" ? "Copied" : "Copy Result"}
            </button>

          </div>

          {copyStatus === "failed" && (
            <p role="status" className="mt-3 text-center text-xs text-slate-600">
              Clipboard unavailable. You can select and copy the result manually.
            </p>
          )}
        </section>

        {/* POPULAR CONVERSIONS */}
        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Popular Conversions
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Select a common property measurement conversion.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {popularConversions.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setFrom(item.from)
                  setTo(item.to)
                  setAmount("1")
                  setActiveSide("from")
                  setCopyStatus("idle")
                }}
                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#E0E6EF] px-3 py-4 text-left text-xs font-semibold transition-colors hover:border-[#D5A52A] hover:bg-[#FFF9E9] sm:text-sm"
              >
                {item.label}
                <ArrowRight className="size-4 shrink-0 text-[#B58A2A]" />
              </button>
            ))}
          </div>
        </section>

        {/* CONVERSION TABLE */}
        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Standard Property Area Conversion Chart
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Reference measurements based on {standard} square feet per Marla.
            The chart updates automatically when you change the Marla size.
          </p>

          <div
            role="region"
            aria-label="Property area conversion table"
            tabIndex={0}
            className="mt-5 overflow-x-auto rounded-xl border border-[#E0E6EF]"
          >
            <table className="w-full min-w-[620px] text-center text-sm">
              <thead className="bg-[#102B4D] text-white">
                <tr>
                  {["Marla", "Kanal", "Sq. Feet", "Sq. Yards", "Sq. Meters", "Acre"].map((heading) => (
                    <th key={heading} scope="col" className="whitespace-nowrap px-3 py-4 font-semibold">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {table.map((row, index) => (
                  <tr
                    key={row.marla}
                    className={`border-b border-slate-100 last:border-0 hover:bg-[#FFF9E9] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#F7F9FC]"
                    }`}
                  >
                    <th scope="row" className="px-3 py-3 font-bold">
                      {row.marla}
                    </th>
                    <td className="px-3 py-3">{formatArea(row.kanal)}</td>
                    <td className="px-3 py-3">{formatArea(row.sqft)}</td>
                    <td className="px-3 py-3">{formatArea(row.sqyd)}</td>
                    <td className="px-3 py-3">{formatArea(row.sqm)}</td>
                    <td className="px-3 py-3">{formatArea(row.acre)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* MEASUREMENT GUIDE */}
        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Understanding Property Measurements in Pakistan
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            Pakistani property listings commonly use Marla, Kanal,
            square feet and square yards. International measurements
            include square meters, hectares and acres.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {MARLA_STANDARDS.map((size) => (
              <div
                key={size}
                className="rounded-xl border border-[#E0E6EF] bg-[#F7F9FC] p-4"
              >
                <p className="text-xs font-bold uppercase text-[#98701C]">
                  Marla Standard
                </p>

                <p className="mt-2 text-xl font-extrabold">
                  {size} sq. ft.
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  1 Kanal = {formatArea(size * 20)} sq. ft.
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-[#E9D7AB] bg-[#FFF9E9] p-4">
            <p className="flex items-center gap-2 text-sm font-bold">
              <Info size={17} />
              Important Measurement Note
            </p>

            <p className="mt-2 text-xs leading-6 text-slate-700">
              Different Marla standards can produce different conversion
              results. Confirm the applicable standard using your official
              property records or housing society documentation before
              making a purchase or valuation decision.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className={card}>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Frequently Asked Questions
          </h2>

          <div className="mt-5 space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="rounded-xl border border-[#E0E6EF] px-4 py-4"
              >
                <summary className="cursor-pointer text-sm font-bold">
                  {faq.question}
                </summary>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* MORE TOOLS */}
        <section className="rounded-2xl bg-[#102B4D] px-5 py-7 text-center text-white sm:px-8">
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Explore More Property Tools
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-200">
            Make smarter property decisions with Plot Visitor.
          </p>

          <Link
            href="/tools"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#D5A52A] px-5 py-3 text-sm font-bold text-[#102B4D] hover:bg-[#F2C75E]"
          >
            View All Property Tools
            <ArrowRight size={16} />
          </Link>
        </section>

      </div>
    </main>
  )
}