import type { ReactNode } from "react"
import "./stays-responsive.css"

/* PV_STAYS_RESPONSIVE_V1 */

export default function StaysLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="pv-stays-responsive">
      {children}
    </div>
  )
}