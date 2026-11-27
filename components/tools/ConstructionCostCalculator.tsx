"use client"

import { useMemo, useState } from "react"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import {
  ArrowLeft,
  Building2,
  Calculator,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Info,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react"

type Mode = "quick" | "boq"
type Scope = "grey" | "finishing" | "complete"
type Quality = "standard" | "premium" | "luxury" | "custom"

type Rates = {
  greyLow: number
  greyHigh: number
  finishLow: number
  finishHigh: number
}

type Floor = {
  id: string
  name: string
  enabled: boolean
  area: number
  greyFactor: number
  finishFactor: number
}

type Extra = {
  id: string
  name: string
  enabled: boolean
  amount: number
}

type BOQItem = {
  id: string
  category: string
  description: string
  unit: string
  quantity: number
  materialRate: number
  labourRate: number
  waste: number
}

const presets: Record<Exclude<Quality, "custom">, Rates> = {
  standard: {
    greyLow: 2900,
    greyHigh: 3300,
    finishLow: 3600,
    finishHigh: 4300,
  },
  premium: {
    greyLow: 3300,
    greyHigh: 3700,
    finishLow: 4800,
    finishHigh: 6300,
  },
  luxury: {
    greyLow: 3700,
    greyHigh: 4200,
    finishLow: 6800,
    finishHigh: 9500,
  },
}

const initialFloors: Floor[] = [
  { id: "basement", name: "Basement", enabled: false, area: 0, greyFactor: 1, finishFactor: 1 },
  { id: "ground", name: "Ground Floor", enabled: true, area: 900, greyFactor: 1, finishFactor: 1 },
  { id: "first", name: "First Floor", enabled: true, area: 900, greyFactor: 1, finishFactor: 1 },
  { id: "second", name: "Second Floor", enabled: false, area: 0, greyFactor: 1, finishFactor: 1 },
  { id: "mumty", name: "Rooftop Room / Mumty", enabled: false, area: 0, greyFactor: 1, finishFactor: 1 },
]

const initialExtras: Extra[] = [
  { id: "boundary", name: "Boundary Wall / Gate", enabled: false, amount: 0 },
  { id: "drawings", name: "Architecture / Engineering / Approvals", enabled: false, amount: 0 },
  { id: "utility", name: "Utility Connections", enabled: false, amount: 0 },
  { id: "outdoor", name: "External Works / Landscaping", enabled: false, amount: 0 },
  { id: "equipment", name: "Solar / HVAC / Lift / Other Equipment", enabled: false, amount: 0 },
  { id: "other", name: "Other Separately Quoted Works", enabled: false, amount: 0 },
]

const catalog: Record<string, string[]> = {
  "Site Preparation": ["Site survey", "Site clearing", "Demolition", "Site setup"],
  "Earthwork & Foundation": ["Excavation", "Backfilling", "Compaction", "PCC", "RCC foundations", "DPC"],
  "RCC Structure": ["Reinforcement steel", "Concrete", "Shuttering", "Columns", "Beams", "Roof slabs", "Stairs"],
  "Masonry & Plaster": ["Brick or block work", "Internal plaster", "External plaster", "Lintels"],
  "Waterproofing": ["Roof waterproofing", "Bathroom waterproofing", "Termite treatment", "Roof insulation"],
  "Plumbing": ["Water supply piping", "Drain piping", "Water tanks", "Pumps", "Plumbing fixtures"],
  "Electrical": ["Electrical conduits", "Wiring", "Distribution board", "Switches and sockets", "Lighting"],
  "Flooring": ["Floor tiles", "Marble or stone", "Screed", "Skirting", "Stair finishes"],
  "Doors & Windows": ["Main entrance door", "Internal doors", "Windows and glazing", "Iron grills", "Gates"],
  "Kitchens & Bathrooms": ["Kitchen cabinets", "Countertops", "Sanitary fittings", "Bathroom accessories"],
  "Paint & Ceilings": ["Interior paint", "Exterior paint", "False ceiling", "Decorative work"],
  "Mechanical & Exterior": ["Air conditioning", "Ventilation", "Solar system", "Paving", "Landscaping"],
  "Professional & Other": ["Architect fees", "Structural drawings", "Approval charges", "Utility connections", "Site supervision"],
}

const fmt = (n: number) =>
  `PKR ${Math.round(Number.isFinite(n) ? n : 0).toLocaleString("en-PK")}`

const nonnegative = (n: number) => Number.isFinite(n) ? Math.max(0, n) : 0
const pct = (n: number) => Math.min(100, nonnegative(n))

const moneyShort = (n: number) =>
  n >= 10000000
    ? `PKR ${(n / 10000000).toFixed(2)} Crore`
    : n >= 100000
      ? `PKR ${(n / 100000).toFixed(2)} Lakh`
      : fmt(n)

const numberValue = (value: string) => nonnegative(Number(value))

const field =
  "h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#102B4D] outline-none transition-all focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/15"

const smallField =
  "h-10 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 text-sm text-[#102B4D] outline-none focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/10"

const label = "mb-1.5 block text-xs font-semibold text-[#102B4D]"
const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#102B4D] transition-colors hover:border-[#B58A2A] hover:bg-[#FFFBF1]"

const initialBOQ: BOQItem[] = []

const costOfItem = (item: BOQItem) => {
  const qty = nonnegative(item.quantity)
  const material = qty * nonnegative(item.materialRate) * (1 + pct(item.waste) / 100)
  const labour = qty * nonnegative(item.labourRate)
  return { material, labour, total: material + labour }
}

const csvEscape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`

export default function ConstructionCostCalculator() {
  const [mode, setMode] = useState<Mode>("quick")
  const [society, setSociety] = useState("")
  const [plot, setPlot] = useState("5")
  const [marlaSqft, setMarlaSqft] = useState(225)
  const [project, setProject] = useState("New residential house")
  const [scope, setScope] = useState<Scope>("complete")
  const [quality, setQuality] = useState<Quality>("standard")
  const [rates, setRates] = useState<Rates>({ ...presets.standard })
  const [floors, setFloors] = useState<Floor[]>(initialFloors)
  const [extras, setExtras] = useState<Extra[]>(initialExtras)
  const [overhead, setOverhead] = useState(0)
  const [tax, setTax] = useState(0)
  const [contingency, setContingency] = useState(10)
  const [rows, setRows] = useState<BOQItem[]>(initialBOQ)
  const [category, setCategory] = useState("Site Preparation")
  const [newDescription, setNewDescription] = useState("")
  const [notice, setNotice] = useState("")

  const setRate = (key: keyof Rates, value: number) => {
    setRates((old) => ({ ...old, [key]: value }))
    setQuality("custom")
  }

  const chooseQuality = (value: Quality) => {
    setQuality(value)
    if (value !== "custom") setRates({ ...presets[value] })
  }

  const changePlot = (value: string) => {
    setPlot(value)
    const suggested: Record<string, number> = {
      "3": 550,
      "5": 900,
      "7": 1200,
      "10": 1600,
      "20": 2500,
    }
    if (suggested[value]) {
      const area = suggested[value]
      setFloors((old) => old.map((f) =>
        f.id === "ground" || f.id === "first"
          ? { ...f, area }
          : f
      ))
    }
  }

  const quick = useMemo(() => {
    let covered = 0
    let greyLow = 0
    let greyHigh = 0
    let finishLow = 0
    let finishHigh = 0

    for (const f of floors) {
      if (!f.enabled) continue
      const area = nonnegative(f.area)
      covered += area

      if (scope !== "finishing") {
        greyLow += area * nonnegative(f.greyFactor) * nonnegative(rates.greyLow)
        greyHigh += area * nonnegative(f.greyFactor) * nonnegative(rates.greyHigh)
      }

      if (scope !== "grey") {
        finishLow += area * nonnegative(f.finishFactor) * nonnegative(rates.finishLow)
        finishHigh += area * nonnegative(f.finishFactor) * nonnegative(rates.finishHigh)
      }
    }

    const extra = extras
      .filter((e) => e.enabled)
      .reduce((sum, e) => sum + nonnegative(e.amount), 0)

    const lowDirect = greyLow + finishLow + extra
    const highDirect = greyHigh + finishHigh + extra

    const calculateTotal = (direct: number) => {
      const fee = direct * pct(overhead) / 100
      const taxes = (direct + fee) * pct(tax) / 100
      const reserve = (direct + fee + taxes) * pct(contingency) / 100
      return { fee, taxes, reserve, total: direct + fee + taxes + reserve }
    }

    return {
      covered, greyLow, greyHigh, finishLow, finishHigh, extra,
      lowDirect, highDirect,
      low: calculateTotal(lowDirect),
      high: calculateTotal(highDirect),
    }
  }, [floors, scope, rates, extras, overhead, tax, contingency])

  const boq = useMemo(() => {
    let material = 0
    let labour = 0

    rows.forEach((row) => {
      const cost = costOfItem(row)
      material += cost.material
      labour += cost.labour
    })

    const direct = material + labour
    const fee = direct * pct(overhead) / 100
    const taxes = (direct + fee) * pct(tax) / 100
    const reserve = (direct + fee + taxes) * pct(contingency) / 100

    return {
      material, labour, direct, fee, taxes, reserve,
      total: direct + fee + taxes + reserve,
    }
  }, [rows, overhead, tax, contingency])

  const boqGroups = useMemo(() =>
    Object.keys(catalog)
      .map((name) => ({
        name,
        total: rows
          .filter((r) => r.category === name)
          .reduce((sum, r) => sum + costOfItem(r).total, 0),
      }))
      .filter((g) => g.total > 0),
    [rows]
  )

  const quickValid =
    Number.isFinite(quick.covered) &&
    Number.isFinite(quick.low.total) &&
    Number.isFinite(quick.high.total) &&
    quick.covered > 0 &&
    Object.values(rates).every((v) => Number.isFinite(v) && v >= 0) &&
    rates.greyLow <= rates.greyHigh &&
    rates.finishLow <= rates.finishHigh &&
    floors.filter((f) => f.enabled).every((f) =>
      f.area > 0 && f.area <= 100000 &&
      f.greyFactor > 0 && f.finishFactor > 0
    )

  const boqValid =
    Number.isFinite(boq.total) && rows.length > 0 &&
    rows.every((r) => r.description.trim() && r.quantity > 0 &&
      Number.isFinite(r.quantity) && Number.isFinite(r.materialRate) && Number.isFinite(r.labourRate) && Number.isFinite(r.waste) && r.materialRate >= 0 && r.labourRate >= 0 && r.waste >= 0 && r.waste <= 100
    )

  const updateFloor = (id: string, data: Partial<Floor>) =>
    setFloors((old) => old.map((f) => f.id === id ? { ...f, ...data } : f))

  const updateExtra = (id: string, data: Partial<Extra>) =>
    setExtras((old) => old.map((e) => e.id === id ? { ...e, ...data } : e))

  const updateRow = (id: string, data: Partial<BOQItem>) =>
    setRows((old) => old.map((r) => r.id === id ? { ...r, ...data } : r))

  const addRow = () => {
    const description = newDescription.trim()
    if (!description) {
      setNotice("Enter a BOQ item description before adding.")
      return
    }
    setRows((old) => [...old, {
      id: `boq-${Date.now()}-${old.length}`,
      category,
      description,
      unit: "unit",
      quantity: 0,
      materialRate: 0,
      labourRate: 0,
      waste: 0,
    }])
    setNewDescription("")
    setNotice("")
  }

  const saveDraft = () => {
    try {
      localStorage.setItem("pv-construction-estimate-v2", JSON.stringify({
        version: 2, society, plot, marlaSqft, project, mode,
        scope, quality, rates, floors, extras,
        overhead, tax, contingency, rows,
      }))
      setNotice("Draft saved in this browser.")
    } catch {
      setNotice("Unable to save this draft in browser storage.")
    }
  }

  const loadDraft = () => {
    try {
      const stored = localStorage.getItem("pv-construction-estimate-v2")
      if (!stored) {
        setNotice("No locally saved estimate found.")
        return
      }
      const d = JSON.parse(stored)
      if (d.version !== 2 || !Array.isArray(d.floors) || !Array.isArray(d.rows)) {
        setNotice("Saved estimate format is not supported.")
        return
      }
      setSociety(typeof d.society === "string" ? d.society : "")
      setPlot(typeof d.plot === "string" ? d.plot : "5")
      setMarlaSqft(numberValue(String(d.marlaSqft ?? 225)))
      setProject(typeof d.project === "string" ? d.project : "New residential house")
      setMode(d.mode === "boq" ? "boq" : "quick")
      setScope(["grey", "finishing", "complete"].includes(d.scope) ? d.scope : "complete")
      setQuality(["standard", "premium", "luxury", "custom"].includes(d.quality) ? d.quality : "standard")
      if (d.rates && Object.values(d.rates).every((v) => typeof v === "number" && Number.isFinite(v))) setRates(d.rates)
      setFloors(d.floors)
      setExtras(Array.isArray(d.extras) ? d.extras : initialExtras)
      setOverhead(numberValue(String(d.overhead ?? 0)))
      setTax(numberValue(String(d.tax ?? 0)))
      setContingency(numberValue(String(d.contingency ?? 10)))
      setRows(d.rows)
      setNotice("Saved estimate restored.")
    } catch {
      setNotice("Unable to read saved estimate.")
    }
  }

  const downloadCSV = () => {
    if (mode === "boq" && !boqValid) {
      setNotice("Complete BOQ descriptions, quantities and rates before exporting.")
      return
    }
    if (mode === "quick" && !quickValid) {
      setNotice("Correct the covered areas and rates before exporting.")
      return
    }

    const header = [
      ["Plot Visitor Construction Cost Estimate"],
      ["Estimate date", new Date().toLocaleDateString("en-PK")],
      ["City", "Lahore"],
      ["Society", society],
      ["Project", project],
      ["Plot", plot, "Marla convention", marlaSqft],
      ["Mode", mode],
      ["Contractor overhead (%)", overhead],
      ["Tax (%)", tax],
      ["Contingency (%)", contingency],
      [],
    ]

    const lines: (string | number)[][] = header

    if (mode === "quick") {
      lines.push(
        ["Floor", "Area sq ft", "Grey factor", "Finishing factor"],
        ...floors.filter((f) => f.enabled).map((f) =>
          [f.name, f.area, f.greyFactor, f.finishFactor]
        ),
        [],
        ["Grey rate low", rates.greyLow],
        ["Grey rate high", rates.greyHigh],
        ["Finishing rate low", rates.finishLow],
        ["Finishing rate high", rates.finishHigh],
        ["Grey total low", quick.greyLow],
        ["Grey total high", quick.greyHigh],
        ["Finishing total low", quick.finishLow],
        ["Finishing total high", quick.finishHigh],
        ["Extra works", quick.extra],
        ["Total low", quick.low.total],
        ["Total high", quick.high.total],
      )
      extras.filter((e) => e.enabled).forEach((e) =>
        lines.push([e.name, e.amount])
      )
    } else {
      lines.push(
        ["Category", "Item", "Unit", "Quantity", "Material rate", "Labour rate", "Waste %", "Material cost", "Labour cost", "Total"],
        ...rows.map((r) => {
          const c = costOfItem(r)
          return [r.category, r.description, r.unit, r.quantity,
            r.materialRate, r.labourRate, r.waste,
            c.material, c.labour, c.total]
        }),
        [],
        ["Material total", boq.material],
        ["Labour total", boq.labour],
        ["Direct total", boq.direct],
        ["Contractor overhead", boq.fee],
        ["Tax", boq.taxes],
        ["Contingency", boq.reserve],
        ["Grand total", boq.total],
      )
    }

    lines.push(
      [],
      ["Disclaimer", "Indicative estimate only; not a binding quotation."],
      ["Exclusions", "Land and any works not explicitly included."],
      ["Rate status", "Editable illustrative rates; not live supplier quotations."],
    )

    const csv = "\uFEFF" + lines.map((line) => line.map(csvEscape).join(",")).join("\r\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `plotvisitor-construction-${mode}-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    setNotice("CSV estimate exported.")
  }

  const reset = () => {
    setSociety("")
    setPlot("5")
    setMarlaSqft(225)
    setProject("New residential house")
    setScope("complete")
    setQuality("standard")
    setRates({ ...presets.standard })
    setFloors(initialFloors)
    setExtras(initialExtras)
    setOverhead(0)
    setTax(0)
    setContingency(10)
    setRows([])
    setNotice("Current form reset. Saved draft was not deleted.")
  }

  return (
    <main className="pv-tool-ui bg-[#F7F9FC] text-[#102B4D]">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-9 lg:px-10">
        <PropertyToolHeader
    title="Construction Cost Calculator"
    description="Estimate Lahore construction costs using covered areas, editable rates and detailed BOQ."
/>

        <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-1.5 sm:max-w-md">
          {([
            ["quick", "Quick Estimate", Calculator],
            ["boq", "Detailed BOQ", ClipboardList],
          ] as const).map(([value, text, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => { setMode(value); setNotice("") }}
              aria-pressed={mode === value}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold transition-all ${
                mode === value
                  ? "bg-[#102B4D] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={16} /> {text}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4">

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold">
                <Building2 size={18} className="text-[#B58A2A]" />
                Project Information
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={label}>City</label>
                  <input className={`${field} bg-slate-50`} value="Lahore" readOnly />
                  <p className="mt-1 text-[11px] text-slate-500">Other cities require verified rate data.</p>
                </div>
                <div>
                  <label htmlFor="pv-society" className={label}>Area / Society (optional)</label>
                  <input id="pv-society" value={society} onChange={(e) => setSociety(e.target.value)} placeholder="DHA, Bahria Town, etc." className={field} />
                </div>
                <div>
                  <label htmlFor="pv-project" className={label}>Project Type</label>
                  <select id="pv-project" value={project} onChange={(e) => setProject(e.target.value)} className={field}>
                    <option>New residential house</option>
                    <option>Residential extension</option>
                    <option>Residential renovation</option>
                  </select>
                  {project !== "New residential house" && (
                    <p className="mt-1 text-xs text-amber-700">
                      Use actual work quantities in BOQ mode for this project type.
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="pv-marla" className={label}>Marla convention (sq. ft.)</label>
                  <select id="pv-marla" className={field} value={marlaSqft} onChange={(e) => setMarlaSqft(Number(e.target.value))}>
                    <option value={225}>225 sq. ft.</option>
                    <option value={250}>250 sq. ft.</option>
                    <option value={272.25}>272.25 sq. ft.</option>
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <p className={label}>Plot size</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["3", "3 Marla"], ["5", "5 Marla"], ["7", "7 Marla"],
                    ["10", "10 Marla"], ["20", "1 Kanal"], ["custom", "Custom"],
                  ].map(([value, text]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={plot === value}
                      onClick={() => changePlot(value)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        plot === value
                          ? "border-[#102B4D] bg-[#102B4D] text-white"
                          : "border-slate-200 hover:border-[#B58A2A]"
                      }`}
                    >
                      {text}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Plot size is a reference. Suggested floor areas are examples, not approved coverage limits.
                  {plot !== "custom" ? ` Land area: ${(Number(plot) * marlaSqft).toLocaleString("en-PK")} sq. ft.` : ""}
                </p>
              </div>
            </section>

            {mode === "quick" ? (
              <>
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h2 className="mb-2 text-base font-bold">1. Floor-by-Floor Covered Area</h2>
                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    Enter actual covered area for each floor. Basement and rooftop areas can have separate cost factors.
                  </p>

                  <div className="space-y-3">
                    {floors.map((floor) => (
                      <div key={floor.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                        <label className="flex items-center gap-2 text-sm font-semibold">
                          <input
                            type="checkbox"
                            checked={floor.enabled}
                            onChange={(e) => updateFloor(floor.id, { enabled: e.target.checked })}
                            className="accent-[#102B4D]"
                          />
                          {floor.name}
                        </label>
                        {floor.enabled && (
                          <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            <div>
                              <label className={label}>Covered area (sq. ft.)</label>
                              <input aria-label={`${floor.name} covered area`} type="number" min="0" value={floor.area}
                                onChange={(e) => updateFloor(floor.id, { area: numberValue(e.target.value) })}
                                className={smallField} />
                            </div>
                            <div>
                              <label className={label}>Grey cost factor</label>
                              <input aria-label={`${floor.name} grey cost factor`} type="number" min="0.1" step="0.05"
                                value={floor.greyFactor}
                                onChange={(e) => updateFloor(floor.id, { greyFactor: numberValue(e.target.value) })}
                                className={smallField} />
                            </div>
                            <div>
                              <label className={label}>Finishing cost factor</label>
                              <input aria-label={`${floor.name} finishing cost factor`} type="number" min="0.1" step="0.05"
                                value={floor.finishFactor}
                                onChange={(e) => updateFloor(floor.id, { finishFactor: numberValue(e.target.value) })}
                                className={smallField} />
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl bg-[#F5F7FA] p-3 text-sm font-medium">
                    Total covered area: <strong>{quick.covered.toLocaleString("en-PK")} sq. ft.</strong>
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h2 className="mb-4 text-base font-bold">2. Construction Scope & Quality</h2>

                  <p className={label}>Construction scope</p>
                  <div className="mb-4 grid grid-cols-3 gap-2">
                    {([
                      ["grey", "Grey Only"],
                      ["finishing", "Finishing Only"],
                      ["complete", "Complete"],
                    ] as const).map(([value, text]) => (
                      <button key={value} type="button" onClick={() => setScope(value)}
                        aria-pressed={scope === value}
                        className={`min-h-11 rounded-xl border px-1 text-xs font-semibold transition-colors ${
                          scope === value
                            ? "border-[#102B4D] bg-[#102B4D] text-white"
                            : "border-slate-200 hover:border-[#B58A2A]"
                        }`}>
                        {text}
                      </button>
                    ))}
                  </div>

                  <p className={label}>Construction quality</p>
                  <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["standard", "premium", "luxury", "custom"] as const).map((value) => (
                      <button key={value} type="button" aria-pressed={quality === value}
                        onClick={() => chooseQuality(value)}
                        className={`min-h-10 rounded-xl border px-2 text-xs font-semibold capitalize transition-colors ${
                          quality === value
                            ? "border-[#B58A2A] bg-[#FFF8EB]"
                            : "border-slate-200 hover:border-[#B58A2A]"
                        }`}>
                        {value}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {([
                      ["greyLow", "Grey minimum"],
                      ["greyHigh", "Grey maximum"],
                      ["finishLow", "Finishing minimum"],
                      ["finishHigh", "Finishing maximum"],
                    ] as const).map(([key, text]) => (
                      <div key={key}>
                        <label className={label}>{text} (PKR/sq. ft.)</label>
                        <input type="number" min="0" value={rates[key]}
                          onChange={(e) => setRate(key, numberValue(e.target.value))}
                          className={field}
                          disabled={(scope === "grey" && key.startsWith("finish")) ||
                            (scope === "finishing" && key.startsWith("grey"))}
                          aria-label={text}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-5 text-slate-500">
                    Indicative Lahore planning bands, not live quotations. Confirm quality, inclusions and rates with contractors.
                    Cost factors adjust individual floors when their conditions differ.
                  </p>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h2 className="mb-2 text-base font-bold">3. Additional Construction Expenses</h2>
                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    Enable only costs excluded from your per-square-foot rates to prevent double counting.
                  </p>
                  <div className="space-y-2">
                    {extras.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3">
                        <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium">
                          <input type="checkbox" checked={item.enabled}
                            onChange={(e) => updateExtra(item.id, { enabled: e.target.checked })}
                            className="accent-[#102B4D]" />
                          {item.name}
                        </label>
                        {item.enabled && (
                          <input type="number" min="0" aria-label={`${item.name} amount`}
                            value={item.amount}
                            onChange={(e) => updateExtra(item.id, { amount: numberValue(e.target.value) })}
                            className={`${smallField} w-32 flex-none`} />
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <>
                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h2 className="mb-2 text-base font-bold">1. Add Bill of Quantities Items</h2>
                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    Use measured quantities from drawings and supplier quotations. No material quantities or prices are invented.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className={label}>Work category</label>
                      <select className={field} value={category} onChange={(e) => {
                        setCategory(e.target.value)
                        setNewDescription("")
                      }}>
                        {Object.keys(catalog).map((name) =>
                          <option key={name}>{name}</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className={label}>Item description</label>
                      <input className={field} value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Type item or choose suggestion"
                        list="pv-boq-items"
                      />
                      <datalist id="pv-boq-items">
                        {catalog[category].map((name) => <option key={name} value={name} />)}
                      </datalist>
                    </div>
                  </div>

                  <button type="button" onClick={addRow}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#102B4D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#173D68]">
                    <Plus size={16} /> Add BOQ Item
                  </button>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <h2 className="mb-2 text-base font-bold">2. Itemized Construction Costs</h2>
                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    Material cost includes wastage. Labour is calculated separately. Choose the correct measurement unit.
                  </p>

                  {rows.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                      No BOQ items added. Add a measured work item above.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {rows.map((item, index) => {
                        const cost = costOfItem(item)
                        return (
                          <div key={item.id} className="rounded-xl border border-slate-200 p-3">
                            <div className="mb-3 flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[#B58A2A]">{item.category}</p>
                                <p className="text-sm font-bold">{index + 1}. {item.description}</p>
                              </div>
                              <button type="button" aria-label={`Remove ${item.description}`}
                                onClick={() => setRows((old) => old.filter((r) => r.id !== item.id))}
                                className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                                <Trash2 size={16} />
                              </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                              <div>
                                <label className={label}>Unit</label>
                                <select className={smallField} value={item.unit}
                                  onChange={(e) => updateRow(item.id, { unit: e.target.value })}>
                                  {["unit", "job", "sq ft", "cft", "cum", "rft", "kg", "tonne", "bag", "1000 bricks", "set"].map((u) =>
                                    <option key={u}>{u}</option>
                                  )}
                                </select>
                              </div>
                              {([
                                ["quantity", "Quantity"],
                                ["materialRate", "Material / unit"],
                                ["labourRate", "Labour / unit"],
                                ["waste", "Waste %"],
                              ] as const).map(([key, text]) => (
                                <div key={key}>
                                  <label className={label}>{text}</label>
                                  <input type="number" min="0" step="any"
                                    aria-label={`${item.description} ${text}`}
                                    value={item[key]}
                                    onChange={(e) => updateRow(item.id, { [key]: numberValue(e.target.value) })}
                                    className={smallField}
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="mt-3 flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 p-2 text-xs">
                              <span>Material: {fmt(cost.material)} · Labour: {fmt(cost.labour)}</span>
                              <strong>Total: {fmt(cost.total)}</strong>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>
              </>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="mb-3 text-base font-bold">
                {mode === "quick" ? "4. " : "3. "}Fees, Taxes & Contingency
              </h2>
              <p className="mb-4 text-xs leading-5 text-slate-500">
                Enter only separately applicable percentages. Keep a value at zero if already included in your rates.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  ["overhead", "Overhead / Profit", overhead, setOverhead],
                  ["tax", "Applicable Tax", tax, setTax],
                  ["contingency", "Contingency", contingency, setContingency],
                ] as const).map(([id, text, value, setter]) => (
                  <div key={id}>
                    <label htmlFor={`pv-${id}`} className={label}>{text} (%)</label>
                    <input id={`pv-${id}`} type="number" min="0" max="100" value={value}
                      onChange={(e) => setter(Math.min(100, numberValue(e.target.value)))}
                      className={field} />
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-20">
            <section className="rounded-2xl bg-[#102B4D] p-5 text-white shadow-lg sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E9C76F]">
                {mode === "quick" ? "Estimated Budget Range" : "Detailed BOQ Total"}
              </p>

              {mode === "quick" ? (
                <>
                  <p aria-live="polite" className="mt-3 break-words text-2xl font-bold sm:text-3xl">
                    {quickValid ? moneyShort(quick.low.total) : "Check entered values"}
                  </p>
                  {quickValid && (
                    <p className="mt-1 text-base font-semibold text-[#F1D995]">
                      to {moneyShort(quick.high.total)}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-white/65">
                    Total area: {quick.covered.toLocaleString("en-PK")} sq. ft.
                  </p>
                  <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs">
                    {[
                      ["Grey structure", quick.greyLow, quick.greyHigh],
                      ["Finishing", quick.finishLow, quick.finishHigh],
                      ["Extra works", quick.extra, quick.extra],
                      ["Overhead / profit", quick.low.fee, quick.high.fee],
                      ["Tax", quick.low.taxes, quick.high.taxes],
                      ["Contingency", quick.low.reserve, quick.high.reserve],
                    ].map(([name, low, high]) => (
                      <div key={String(name)} className="flex justify-between gap-2">
                        <span className="text-white/70">{name}</span>
                        <span className="text-right font-semibold">{fmt(Number(low))}
                          {Number(low) !== Number(high) ? ` – ${fmt(Number(high))}` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                  {quickValid && quick.covered > 0 && (
                    <p className="mt-4 border-t border-white/15 pt-3 text-xs text-white/75">
                      Effective cost: {fmt(quick.low.total / quick.covered)} – {fmt(quick.high.total / quick.covered)} per sq. ft.
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p aria-live="polite" className="mt-3 break-words text-2xl font-bold sm:text-3xl">
                    {boqValid ? moneyShort(boq.total) : "Enter measured items"}
                  </p>
                  <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs">
                    {([
                      ["Material", boq.material],
                      ["Labour", boq.labour],
                      ["Direct cost", boq.direct],
                      ["Overhead / profit", boq.fee],
                      ["Tax", boq.taxes],
                      ["Contingency", boq.reserve],
                    ] as const).map(([name, amount]) => (
                      <div key={name} className="flex justify-between gap-2">
                        <span className="text-white/70">{name}</span>
                        <span className="font-semibold">{fmt(amount)}</span>
                      </div>
                    ))}
                  </div>
                  {boqGroups.length > 0 && (
                    <div className="mt-4 border-t border-white/15 pt-3">
                      <p className="mb-2 text-xs font-semibold text-[#E9C76F]">Category Breakdown</p>
                      {boqGroups.map((g) =>
                        <div key={g.name} className="mb-2 flex justify-between gap-2 text-xs">
                          <span className="text-white/70">{g.name}</span>
                          <span>{fmt(g.total)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="mt-5 flex items-start gap-2 border-t border-white/15 pt-4 text-xs leading-5 text-white/75">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#E9C76F]" />
                {mode === "quick"
                  ? "Illustrative planning estimate using editable rates, not a live supplier quotation."
                  : "Exact arithmetic for your entered measured quantities and unit rates; not independently verified prices."}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-3 text-sm font-bold">Estimate Actions</h2>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={saveDraft} className={secondaryButton}>
                  <Save size={15} /> Save Draft
                </button>
                <button type="button" onClick={loadDraft} className={secondaryButton}>
                  <RotateCcw size={15} /> Load Draft
                </button>
                <button type="button" onClick={downloadCSV} className={secondaryButton}>
                  <Download size={15} /> Export CSV
                </button>
                <button type="button" onClick={() => window.print()} className={secondaryButton}>
                  <FileText size={15} /> Print / PDF
                </button>
              </div>
              <button type="button" onClick={reset}
                className="mt-2 w-full rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-[#102B4D]">
                Reset Current Form
              </button>
              {notice && <p role="status" className="mt-3 rounded-lg bg-[#FFF8EB] p-2 text-xs text-[#102B4D]">{notice}</p>}
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Drafts are stored in this browser only. Print / PDF uses your browser&apos;s print dialog.
              </p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="mb-2 flex items-center gap-2 text-sm font-bold">
                <Info size={16} className="text-[#B58A2A]" /> Assumptions & Exclusions
              </h2>
              <p className="text-xs leading-5 text-slate-600">
                Lahore rate presets are indicative planning values, not a live rate database.
                The land cost, soil investigation, unusual foundation conditions, approvals,
                utility connections, landscaping and other work are excluded unless explicitly included.
                Confirm structural design, quantities, contractor scope and applicable tax before building.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}

