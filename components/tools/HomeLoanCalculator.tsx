"use client"

import { useMemo, useState } from "react"
import PropertyToolHeader from "@/components/tools/PropertyToolHeader"
import {
  ArrowLeft, Calculator, ChartNoAxesCombined,
  CheckCircle2, ChevronLeft, ChevronRight,
  Download, FileText, House, Info, Landmark,
  RotateCcw, Save, Wallet,
} from "lucide-react"

type Step = 0 | 1 | 2 | 3
type RateType = "fixed" | "floating"

type LoanState = {
  price: number
  downPct: number
  tenure: number
  rateType: RateType
  fixedRate: number
  kibor: number
  margin: number
  newRate: number
  changeMonth: number
  simulateChange: boolean
  income: number
  debt: number
  extraPayment: number
  processing: number
  valuation: number
  legal: number
  otherFees: number
}

type Payment = {
  month: number
  payment: number
  principalPaid: number
  interestPaid: number
  extraPaid: number
  balance: number
  annualRate: number
}

const initial: LoanState = {
  price: 10000000,
  downPct: 25,
  tenure: 15,
  rateType: "fixed",
  fixedRate: 14,
  kibor: 12.78,
  margin: 2,
  newRate: 16,
  changeMonth: 13,
  simulateChange: false,
  income: 250000,
  debt: 0,
  extraPayment: 0,
  processing: 0,
  valuation: 0,
  legal: 0,
  otherFees: 0,
}

const money = (n: number) =>
  "PKR " + Math.round(n).toLocaleString("en-PK")

const positive = (n: number) =>
  Number.isFinite(n) ? Math.max(0, n) : 0

const percent = (n: number) =>
  Math.min(100, positive(n))

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#102B4D] outline-none transition-colors focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/15"

const labelClass =
  "mb-1.5 block text-xs font-semibold text-[#102B4D]"

function calculateEMI(principal: number, annualRate: number, months: number) {
  if (!Number.isFinite(principal) || !Number.isFinite(annualRate) || !Number.isInteger(months) || principal <= 0 || months <= 0 || annualRate < 0) return 0
  const r = annualRate / 1200
  if (r === 0) return principal / months
  const denominator = -Math.expm1(-months * Math.log1p(r))
  return principal * r / denominator
}

function buildSchedule(
  principal: number,
  years: number,
  initialRate: number,
  extra: number,
  changeMonth?: number,
  changedRate?: number,
) {
  const totalMonths = Number.isFinite(years) && years >= 1 && years <= 30 ? Math.round(years * 12) : 0
  const result: Payment[] = []
  let balance = Number.isFinite(principal) && principal > 0 && Number.isFinite(initialRate) && initialRate >= 0 ? principal : 0
  let totalInterest = 0
  let totalPaid = 0
  let scheduled = calculateEMI(principal, initialRate, totalMonths)

  for (let m = 1; m <= totalMonths && balance > 0.005; m++) {
    const annualRate =
      changeMonth !== undefined &&
      changedRate !== undefined &&
      m >= changeMonth
        ? changedRate
        : initialRate

    if (changeMonth === m) {
      scheduled = calculateEMI(
        balance,
        annualRate,
        totalMonths - m + 1,
      )
    }

    const interest = balance * annualRate / 1200
    const principalFromEMI = Math.min(
      balance,
      Math.max(0, scheduled - interest),
    )
    const extraPaid = Math.min(
      balance - principalFromEMI,
      positive(extra),
    )
    const principalPaid = principalFromEMI + extraPaid
    const payment = principalPaid + interest
    balance = Math.max(0, balance - principalPaid)

    result.push({
      month: m,
      payment,
      principalPaid,
      interestPaid: interest,
      extraPaid,
      balance,
      annualRate,
    })
    totalInterest += interest
    totalPaid += payment
  }

  return {
    rows: result,
    totalInterest,
    totalPaid,
    months: result.length,
    initialEMI: calculateEMI(principal, initialRate, totalMonths),
  }
}

function csvCell(v: unknown) {
  return '"' + String(v ?? "").replace(/"/g, '""') + '"'
}

export default function HomeLoanCalculator() {
  const [step, setStep] = useState<Step>(0)
  const [data, setData] = useState<LoanState>(initial)
  const [showSchedule, setShowSchedule] = useState(false)
  const [notice, setNotice] = useState("")

  const change = <K extends keyof LoanState>(
    key: K,
    value: LoanState[K],
  ) => setData((d) => ({ ...d, [key]: value }))

  const price = positive(data.price)
  const downPct = percent(data.downPct)
  const downAmount = price * downPct / 100
  const principal = price - downAmount

  const rate = data.rateType === "fixed"
    ? positive(data.fixedRate)
    : positive(data.kibor) + positive(data.margin)

  const fees =
    positive(data.processing) +
    positive(data.valuation) +
    positive(data.legal) +
    positive(data.otherFees)

  const months = Math.round(positive(data.tenure) * 12)

  const valid = Object.entries(data).every(([key, value]) => typeof value !== "number" || Number.isFinite(value)) &&
    price > 0 &&
    downPct >= 0 &&
    downPct < 100 &&
    principal > 0 &&
    data.tenure >= 1 &&
    data.tenure <= 30 &&
    rate >= 0 &&
    rate <= 100 &&
    data.extraPayment >= 0 &&
    data.income >= 0 &&
    data.debt >= 0 &&
    (!data.simulateChange ||
      (data.newRate >= 0 &&
        data.newRate <= 100 &&
        Number.isInteger(data.changeMonth) && data.changeMonth >= 1 &&
        data.changeMonth <= months))

  const normal = useMemo(
    () => buildSchedule(principal, data.tenure, rate, 0),
    [principal, data.tenure, rate],
  )

  const early = useMemo(
    () => buildSchedule(
      principal,
      data.tenure,
      rate,
      data.extraPayment,
    ),
    [principal, data.tenure, rate, data.extraPayment],
  )

  const selected = useMemo(
    () => buildSchedule(
      principal,
      data.tenure,
      rate,
      data.extraPayment,
      data.simulateChange ? data.changeMonth : undefined,
      data.simulateChange ? data.newRate : undefined,
    ),
    [
      principal, data.tenure, rate, data.extraPayment,
      data.simulateChange, data.changeMonth, data.newRate,
    ],
  )

  const comparison = useMemo(
    () => buildSchedule(
      principal,
      data.tenure,
      rate + 1,
      0,
    ),
    [principal, data.tenure, rate],
  )

  const emi = normal.initialEMI
  const combinedDebt = emi + positive(data.debt)
  const dti = data.income > 0
    ? combinedDebt / data.income * 100
    : null
  const cashNeeded = downAmount + fees

  const next = () =>
    setStep((s) => Math.min(3, s + 1) as Step)
  const back = () =>
    setStep((s) => Math.max(0, s - 1) as Step)

  const save = () => {
    try {
      localStorage.setItem(
        "pv-home-loan-v2",
        JSON.stringify({ version: 2, data }),
      )
      setNotice("Draft saved in this browser.")
    } catch {
      setNotice("Browser storage is unavailable.")
    }
  }

  const load = () => {
    try {
      const raw = localStorage.getItem("pv-home-loan-v2")
      if (!raw) {
        setNotice("No saved draft found.")
        return
      }
      const parsed = JSON.parse(raw)
      if (parsed.version !== 2 || !parsed.data) {
        setNotice("Unsupported saved draft.")
        return
      }
      const restored: LoanState = { ...initial }
      for (const key of Object.keys(initial) as (keyof LoanState)[]) {
        const value = parsed.data[key]
        if (typeof initial[key] === "number" &&
            typeof value === "number" &&
            Number.isFinite(value) &&
            value >= 0) {
          Object.assign(restored, { [key]: value })
        } else if (key === "rateType" &&
            (value === "fixed" || value === "floating")) {
          restored.rateType = value
        } else if (key === "simulateChange" &&
            typeof value === "boolean") {
          restored.simulateChange = value
        }
      }
      setData(restored)
      setNotice("Saved draft restored.")
    } catch {
      setNotice("Unable to restore draft.")
    }
  }

  const exportCSV = () => {
    if (!valid) {
      setNotice("Correct the loan inputs before exporting.")
      return
    }

    const lines: unknown[][] = [
      ["Plot Visitor Home Loan Estimate"],
      ["Generated", new Date().toLocaleString("en-PK")],
      ["Property price", price],
      ["Down payment percentage", downPct],
      ["Down payment amount", downAmount],
      ["Loan principal", principal],
      ["Financing type", data.rateType],
      ["Initial annual rate percent", rate],
      ["Tenure years", data.tenure],
      ["Initial monthly EMI", emi],
      ["Extra monthly payment", data.extraPayment],
      ["Rate change enabled", data.simulateChange],
      ["Repricing month", data.simulateChange ? data.changeMonth : ""],
      ["Rate after repricing", data.simulateChange ? data.newRate : ""],
      ["Upfront fees", fees],
      ["Projected interest", selected.totalInterest],
      ["Projected repayment", selected.totalPaid],
      ["Projected repayment months", selected.months],
      [],
      ["Month", "Annual rate %", "Total payment", "Interest",
        "Principal incl extra", "Extra payment", "Balance"],
      ...selected.rows.map((r) => [
        r.month, r.annualRate, r.payment,
        r.interestPaid, r.principalPaid,
        r.extraPaid, r.balance,
      ]),
      [],
      ["Disclaimer", "Illustrative reducing-balance projection; not a bank offer."],
    ]

    const csv = "\uFEFF" +
      lines.map((row) => row.map(csvCell).join(",")).join("\r\n")

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    )
    const a = document.createElement("a")
    a.href = url
    a.download = "plotvisitor-home-loan-estimate.csv"
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setNotice("Repayment schedule exported.")
  }

  const numberInput = (
    key: keyof LoanState,
    title: string,
    options?: { min?: number; max?: number; step?: number },
  ) => (
    <div>
      <label htmlFor={`loan-${key}`} className={labelClass}>
        {title}
      </label>
      <input
        id={`loan-${key}`}
        type="number"
        min={options?.min ?? 0}
        max={options?.max}
        step={options?.step ?? "any"}
        value={data[key] as number}
        onChange={(e) =>
          change(key, Number(e.target.value) as never)}
        className={inputClass}
      />
    </div>
  )

  const steps = [
    { title: "Property", icon: House },
    { title: "Interest", icon: Landmark },
    { title: "Affordability", icon: Wallet },
    { title: "Results", icon: ChartNoAxesCombined },
  ]

  const mainButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#173D68] disabled:cursor-not-allowed disabled:opacity-50"

  const outlineButton =
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#102B4D] transition-colors hover:border-[#B58A2A] hover:bg-[#FFF9EC]"

  return (
    <main className="pv-tool-ui min-h-screen bg-[#F7F9FC] text-[#102B4D]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8 lg:py-11">
        <PropertyToolHeader
    title="Home Loan Calculator"
    description="Calculate monthly repayments, financing affordability and detailed repayment schedules."
/>

        <div className="mb-5 grid grid-cols-4 gap-2">
          {steps.map(({ title, icon: Icon }, i) => (
            <button
              type="button"
              key={title}
              onClick={() => setStep(i as Step)}
              aria-current={step === i ? "step" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[11px] font-semibold transition-colors sm:flex-row sm:text-sm ${
                step === i
                  ? "border-[#102B4D] bg-[#102B4D] text-white"
                  : "border-slate-200 bg-white hover:border-[#B58A2A]"
              }`}
            >
              <Icon size={16} />
              {title}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_370px]">
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold">
                    1. Property & Loan Details
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Enter property value and your contribution.
                  </p>
                </div>

                {numberInput("price", "Property Price (PKR)", { min: 1 })}

                <div className="grid gap-3 sm:grid-cols-2">
                  {numberInput("downPct", "Down Payment (%)", {
                    min: 0, max: 99.99,
                  })}
                  <div>
                    <label className={labelClass}>
                      Down Payment (PKR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={price}
                      value={Math.round(downAmount * 100) / 100}
                      onChange={(e) =>
                        change(
                          "downPct",
                          price > 0
                            ? Number(e.target.value) / price * 100
                            : 0,
                        )}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#F3F6FA] p-4">
                  <p className="text-xs text-slate-500">
                    Calculated Loan Amount
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {money(principal)}
                  </p>
                </div>

                {numberInput("tenure", "Loan Tenure (Years)", {
                  min: 1, max: 30, step: 1,
                })}

                <div className="rounded-xl border border-[#F0DEB5] bg-[#FFFBF2] p-3 text-xs leading-5 text-slate-600">
                  A larger down payment reduces your loan amount.
                  Actual financing limits depend on the bank.
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold">
                    2. Interest & Financing Options
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Choose the rate structure used in your projection.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["fixed", "Fixed Interest"],
                    ["floating", "KIBOR-Based"],
                  ] as const).map(([value, title]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={data.rateType === value}
                      onClick={() => change("rateType", value)}
                      className={`min-h-12 rounded-xl border px-2 text-sm font-semibold ${
                        data.rateType === value
                          ? "border-[#B58A2A] bg-[#FFF8EB]"
                          : "border-slate-200 hover:border-[#B58A2A]"
                      }`}
                    >
                      {title}
                    </button>
                  ))}
                </div>

                {data.rateType === "fixed" ? (
                  numberInput("fixedRate", "Annual Interest Rate (%)", {
                    max: 100,
                  })
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {numberInput("kibor", "Assumed KIBOR (%)", {
                      max: 100,
                    })}
                    {numberInput("margin", "Bank Margin (%)", {
                      max: 100,
                    })}
                  </div>
                )}

                <div className="rounded-xl bg-[#F3F6FA] p-4">
                  <p className="text-xs text-slate-500">
                    Initial Annual Rate Used
                  </p>
                  <p className="mt-1 text-xl font-bold">
                    {rate.toFixed(2)}%
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={data.simulateChange}
                      onChange={(e) =>
                        change("simulateChange", e.target.checked)}
                      className="accent-[#102B4D]"
                    />
                    Simulate a future interest-rate change
                  </label>

                  {data.simulateChange && (
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {numberInput(
                        "changeMonth",
                        "Change Starting Month",
                        { min: 1, max: months, step: 1 },
                      )}
                      {numberInput(
                        "newRate",
                        "New Annual Rate (%)",
                        { max: 100 },
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-bold">
                    Additional Upfront Charges
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {numberInput("processing", "Processing Fee (PKR)")}
                    {numberInput("valuation", "Valuation Fee (PKR)")}
                    {numberInput("legal", "Legal Fee (PKR)")}
                    {numberInput("otherFees", "Other Fees (PKR)")}
                  </div>
                </div>

                <p className="flex items-start gap-2 text-xs leading-5 text-slate-500">
                  <Info size={15} className="mt-0.5 shrink-0 text-[#B58A2A]" />
                  KIBOR values are entered manually, not fetched live.
                  Floating-rate estimates are scenarios, and future bank
                  repricing may differ.
                </p>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold">
                    3. Affordability & Early Repayment
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Understand your monthly payment commitments.
                  </p>
                </div>

                {numberInput("income", "Net Monthly Income (PKR)")}
                {numberInput("debt", "Existing Monthly Debt Payments (PKR)")}
                {numberInput(
                  "extraPayment",
                  "Optional Extra Monthly Payment (PKR)",
                )}

                <div className="rounded-xl bg-[#F3F6FA] p-4">
                  <p className="text-xs font-medium text-slate-500">
                    Estimated Debt-to-Income Ratio
                  </p>
                  <p className="mt-1 text-2xl font-bold">
                    {dti === null ? "Not available" : `${dti.toFixed(1)}%`}
                  </p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#B58A2A]"
                      style={{ width: `${Math.min(100, dti ?? 0)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Includes the initial EMI and existing debts, before any
                    optional extra payment. This is an illustration, not
                    an eligibility or loan approval decision.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="font-bold">Early Repayment Scenario</h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Estimated interest saved:
                    <strong className="ml-2 text-[#102B4D]">
                      {money(Math.max(
                        0,
                        normal.totalInterest - early.totalInterest,
                      ))}
                    </strong>
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Months reduced:
                    <strong className="ml-2 text-[#102B4D]">
                      {Math.max(0, normal.months - early.months)}
                    </strong>
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Assumes extra payments reduce principal and shorten
                    tenure, with no early repayment penalties.
                  </p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold">
                    4. Repayment Results & Analysis
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Review financing costs, scenarios and your repayment plan.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Loan Principal", principal],
                    ["Initial Monthly EMI", emi],
                    ["Projected Interest", selected.totalInterest],
                    ["Projected Loan Payments", selected.totalPaid],
                    ["Upfront Cash Required", cashNeeded],
                    ["Additional Fees", fees],
                  ].map(([title, value]) => (
                    <div
                      key={String(title)}
                      className="rounded-xl border border-slate-200 bg-[#FBFCFE] p-3"
                    >
                      <p className="text-xs text-slate-500">
                        {title}
                      </p>
                      <p className="mt-1 break-words text-sm font-bold sm:text-base">
                        {money(Number(value))}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-3 text-sm font-bold">
                    Interest Rate Comparison
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span>Initial rate: {rate.toFixed(2)}%</span>
                      <strong>{money(emi)}/month</strong>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span>Rate + 1 percentage point</span>
                      <strong>{money(comparison.initialEMI)}/month</strong>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Comparison assumes a different constant rate from the
                    beginning of the loan, not repricing mid-loan.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      Amortization Schedule
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowSchedule((s) => !s)}
                      className={outlineButton}
                    >
                      {showSchedule ? "Hide" : "View"} Schedule
                    </button>
                  </div>

                  {showSchedule && (
                    <div className="mt-4 max-h-[440px] overflow-auto rounded-lg border border-slate-200">
                      <table className="min-w-[680px] w-full text-left text-xs">
                        <thead className="sticky top-0 bg-[#F2F5F9] text-[#102B4D]">
                          <tr>
                            {[
                              "Month", "Payment", "Principal",
                              "Interest", "Extra", "Balance",
                            ].map((h) => (
                              <th key={h} className="whitespace-nowrap p-3">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {selected.rows.map((r) => (
                            <tr key={r.month} className="border-t border-slate-100">
                              <td className="p-3">{r.month}</td>
                              <td className="p-3">{Math.round(r.payment).toLocaleString("en-PK")}</td>
                              <td className="p-3">{Math.round(r.principalPaid).toLocaleString("en-PK")}</td>
                              <td className="p-3">{Math.round(r.interestPaid).toLocaleString("en-PK")}</td>
                              <td className="p-3">{Math.round(r.extraPaid).toLocaleString("en-PK")}</td>
                              <td className="p-3">{Math.round(r.balance).toLocaleString("en-PK")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-[#FFF8EB] p-4 text-xs leading-5 text-[#102B4D]">
                  All results use the specified rates, tenure and payment
                  assumptions. Actual bank charges, repricing, contract
                  terms and approval may differ.
                </div>
              </div>
            )}

            {!valid && (
              <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                Please enter a valid property price, down payment,
                loan tenure and interest rates. The tenure must be
                between 1 and 30 years.
              </p>
            )}

            <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className={outlineButton}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={next}
                  className={mainButton}
                >
                  Continue <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className={mainButton}
                >
                  Edit Loan Details
                </button>
              )}
            </div>
          </section>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-[#102B4D] p-5 text-white shadow-lg sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8C36B]">
                Estimated Monthly Installment
              </p>
              <p aria-live="polite" className="mt-3 break-words text-2xl font-bold sm:text-3xl">
                {valid ? money(emi) : "Check your inputs"}
              </p>
              <p className="mt-2 text-xs text-white/70">
                Initial scheduled payment · {data.tenure} years
              </p>

              <div className="mt-5 space-y-3 border-t border-white/15 pt-5 text-sm">
                {[
                  ["Property Price", price],
                  ["Down Payment", downAmount],
                  ["Financed Amount", principal],
                  ["Upfront Fees", fees],
                  ["Projected Interest", selected.totalInterest],
                  ["Projected Repayment", selected.totalPaid],
                ].map(([title, value]) => (
                  <div key={String(title)} className="flex justify-between gap-3">
                    <span className="text-white/70">{title}</span>
                    <strong className="text-right text-xs sm:text-sm">
                      {money(Number(value))}
                    </strong>
                  </div>
                ))}
              </div>

              {data.simulateChange && (
                <p className="mt-4 rounded-lg bg-white/10 p-3 text-xs leading-5">
                  Rate changes from month {data.changeMonth}.
                  The installment is recalculated for the remaining
                  tenure in the repayment schedule.
                </p>
              )}

              <p className="mt-4 flex items-start gap-2 border-t border-white/15 pt-4 text-xs leading-5 text-white/70">
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-[#E8C36B]"
                />
                Illustrative reducing-balance conventional loan calculation.
                Not a bank offer.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
                <Calculator size={17} className="text-[#B58A2A]" />
                Estimate Actions
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={save} className={outlineButton}>
                  <Save size={15} /> Save Draft
                </button>
                <button type="button" onClick={load} className={outlineButton}>
                  <RotateCcw size={15} /> Load Draft
                </button>
                <button type="button" onClick={exportCSV} className={outlineButton}>
                  <Download size={15} /> Export CSV
                </button>
                <button type="button" onClick={() => window.print()} className={outlineButton}>
                  <FileText size={15} /> Print / PDF
                </button>
              </div>
              {notice && (
                <p role="status" className="mt-3 rounded-lg bg-[#FFF8EB] p-3 text-xs">
                  {notice}
                </p>
              )}
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Drafts are stored locally in your browser.
                Reports reflect the current input assumptions.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold">
                <Info size={16} className="text-[#B58A2A]" />
                Important Information
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Loan eligibility, actual interest rates, processing
                charges, tax, insurance and early repayment penalties
                depend on your bank and financing agreement.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
