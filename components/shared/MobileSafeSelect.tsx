"use client"

import { Children, isValidElement, useEffect, useState, type ChangeEvent, type ReactNode, type SelectHTMLAttributes } from "react"
import { Check, ChevronDown, X } from "lucide-react"

type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "onChange" | "value"> & {
  children: ReactNode
  value: string
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
}

type Option = { value: string; label: string; disabled: boolean }

/* PV_MOBILE_SAFE_SELECT_V2: native on desktop, viewport-safe dialog on mobile. */
export default function MobileSafeSelect({ children, value, onChange, disabled, className = "", ...rest }: Props) {
  const [open, setOpen] = useState(false)
  const options: Option[] = Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ value?: string; disabled?: boolean; children?: ReactNode }>(child) || child.type !== "option") return []
    const label = typeof child.props.children === "string" || typeof child.props.children === "number"
      ? String(child.props.children) : String(child.props.value ?? "")
    return [{ value: String(child.props.value ?? label), label, disabled: Boolean(child.props.disabled) }]
  })
  const selected = options.find(item => item.value === value)

  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false) }
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [open])

  function choose(next: string) {
    // Preserve original controlled select onChange handlers.
    onChange({ target: { value: next }, currentTarget: { value: next } } as ChangeEvent<HTMLSelectElement>)
    setOpen(false)
  }

  const title = rest["aria-label"] || "Choose an option"
  return (
    <>
      <select {...rest} disabled={disabled} value={value} onChange={onChange} className={`hidden sm:block ${className}`}>
        {children}
      </select>
      <div className="min-w-0 sm:hidden">
        <button type="button" disabled={disabled} aria-label={title} aria-expanded={open} onClick={() => setOpen(true)}
          className="flex min-h-11 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-sm font-medium text-[#102B4D] disabled:bg-slate-50 disabled:opacity-60">
          <span className="truncate">{selected?.label || options[0]?.label || String(title)}</span>
          <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-slate-950/50 p-0 sm:hidden" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false) }}>
          <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg overflow-hidden rounded-t-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
              <h2 className="text-base font-bold text-[#102B4D]">{title}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close options" className="rounded-full p-2 hover:bg-slate-100"><X className="size-5" /></button>
            </div>
            <div className="max-h-[min(60dvh,440px)] overflow-y-auto overscroll-contain p-2 pb-5">
              {options.map(option => (
                <button type="button" key={option.value} disabled={option.disabled} onClick={() => choose(option.value)}
                  className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm disabled:opacity-40 ${value === option.value ? "bg-amber-50 font-bold text-[#102B4D]" : "text-slate-700 hover:bg-slate-50"}`}>
                  <span className="min-w-0 break-words">{option.label}</span>
                  {value === option.value && <Check className="size-4 shrink-0 text-[#B58A2A]" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}