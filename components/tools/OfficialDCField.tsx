"use client"

type Props = {
  name: string
  value: string
  onChange: (value: string) => void
  allowNotApplicable?: boolean
}

export default function OfficialDCField({
  name,
  value,
  onChange,
  allowNotApplicable = false,
}: Props) {
  const inputStyle =
    "min-h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-[#102B4D] outline-none focus:border-[#C99D32] focus:ring-2 focus:ring-[#C99D32]/15"

  const notApplicable = value === "Not applicable"

  return (
    <div className="space-y-2">
      <input
        type="text"
        aria-label={name}
        className={inputStyle}
        value={notApplicable ? "" : value}
        disabled={notApplicable}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`Enter ${name.toLowerCase()} from official record`}
        autoComplete="off"
      />

      {allowNotApplicable && (
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={notApplicable}
            onChange={(event) =>
              onChange(
                event.target.checked ? "Not applicable" : ""
              )
            }
            className="size-4 accent-[#102B4D]"
          />
          Not applicable
        </label>
      )}

      <p className="text-xs leading-5 text-slate-500">
        Enter the designation shown in the Punjab government
        valuation record.
      </p>
    </div>
  )
}