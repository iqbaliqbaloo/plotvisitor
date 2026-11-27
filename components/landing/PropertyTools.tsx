import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

type IconType =
  | "projects"
  | "calculator"
  | "loan"
  | "area"
  | "plot"
  | "explorer"
  | "search"

const tools: {
  title: string
  description: string
  href: string
  badge: string
  icon: IconType
  featured?: boolean
}[] = [
  {
    title: "Construction Cost",
    description: "Estimate the cost of building your property.",
    href: "/tools/construction-cost",
    badge: "Calculator",
    icon: "calculator",
  },
  {
    title: "Home Loan",
    description: "Explore affordability and financing options.",
    href: "/tools/home-loan",
    badge: "Finance",
    icon: "loan",
  },
  {
    title: "Area Guide",
    description: "Discover neighborhoods and popular areas.",
    href: "/tools/area-guide",
    badge: "Explore",
    icon: "area",
    featured: true,
  },
  {
    title: "Plot Finder",
    description: "Find plots by city, type and location.",
    href: "/tools/plot-finder",
    badge: "Search",
    icon: "plot",
  },
  {
    title: "Property Trends",
    description: "Explore property trends, popular areas and market activity.",
    href: "/tools/property-trends",
    badge: "Insights",
    icon: "explorer",
  },
  {
    title: "Smart Property Search",
    description: "Use filters to narrow properties by city, property type and more.",
    href: "/portal/properties/search",
    badge: "Search",
    icon: "search",
  },
]

export function ToolIcon({
  type,
  className = "size-12",
}: {
  type: IconType
  className?: string
}) {
  const svgProps = {
    viewBox: "0 0 80 80",
    className,
    fill: "none",
    "aria-hidden": true as const,
  }

  switch (type) {
    case "projects":
      return (
        <svg {...svgProps}>
          <path d="M13 67V26l20-9v50M33 67V10l23 9v48M56 67V32l12-5v40" fill="#102B4D" stroke="#D5A52A" strokeWidth="3" strokeLinejoin="round"/>
          <path d="M20 34h6M20 44h6M20 54h6M40 25h7M40 36h7M40 47h7M40 58h7M61 39h3M61 49h3" stroke="#F2C75E" strokeWidth="4" strokeLinecap="round"/>
          <path d="M7 68h66" stroke="#D5A52A" strokeWidth="4" strokeLinecap="round"/>
        </svg>
      )

    case "calculator":
      return (
        <svg {...svgProps}>
          <rect x="19" y="8" width="42" height="64" rx="7" fill="#102B4D" stroke="#D5A52A" strokeWidth="3"/>
          <rect x="25" y="16" width="30" height="16" rx="2" fill="#F2C75E"/>
          <path d="M30 22h19" stroke="#102B4D" strokeWidth="3" strokeLinecap="round"/>
          {[
            [27,39],[39,39],[51,39],
            [27,50],[39,50],[51,50],
            [27,61],[39,61],[51,61]
          ].map(([x,y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="7" height="7" rx="1.5" fill={x === 51 ? "#D5A52A" : "#FFFFFF"}/>
          ))}
        </svg>
      )

    case "loan":
      return (
        <svg {...svgProps}>
          <rect x="12" y="7" width="42" height="62" rx="5" fill="#102B4D" stroke="#D5A52A" strokeWidth="3"/>
          <path d="M22 20H44M22 29H44M22 38H36" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="56" cy="54" r="17" fill="#D5A52A" stroke="#FFFFFF" strokeWidth="2"/>
          <path d="M49 46H57Q64 46 60 53H49M54 53L62 64M49 50H63" stroke="#102B4D" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </svg>
      )

    case "area":
      return (
        <svg {...svgProps}>
          <path d="m8 35 21-8 22 7 21-8v35l-21 8-22-7-21 8V35Z" fill="#102B4D" stroke="#D5A52A" strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M29 27v35M51 34v35M9 51l20-8 22 7 20-8" stroke="#FFFFFF" strokeWidth="2.5"/>
          <path d="M32 20c0-11 8-18 18-18s18 7 18 18c0 12-18 31-18 31S32 32 32 20Z" fill="#D5A52A" stroke="#102B4D" strokeWidth="2"/>
          <circle cx="50" cy="20" r="7" fill="#FFFFFF"/>
        </svg>
      )

    case "plot":
      return (
        <svg {...svgProps}>
          <path d="M9 27L37 13 68 28 40 43Z" fill="#D5A52A" stroke="#102B4D" strokeWidth="3" strokeLinejoin="round"/>
          <path d="M9 27V51L40 67V43M40 67L68 52V28" fill="#102B4D" stroke="#D5A52A" strokeWidth="2.5" strokeLinejoin="round"/>
          <path d="M23 20L54 35M23 35L51 20" stroke="#FFFFFF" strokeWidth="2"/>
          <path d="M5 16V6H16M64 6H75V16M5 63V74H16M64 74H75V63" stroke="#D5A52A" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
        </svg>
      )

    case "explorer":
      return (
        <svg {...svgProps}>
          <path d="M9 68V46h12v22M27 68V36h12v32M45 68V25h12v43" fill="#102B4D" stroke="#102B4D" strokeWidth="2"/>
          <path d="m11 35 18-14 14 6 25-20" stroke="#D5A52A" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M57 7h11v11" stroke="#D5A52A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M7 70h65" stroke="#102B4D" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      )

    case "search":
      return (
        <svg {...svgProps}>
          <rect x="10" y="9" width="49" height="57" rx="6" fill="#102B4D"/>
          <circle cx="21" cy="22" r="3" fill="#D5A52A"/>
          <circle cx="21" cy="34" r="3" fill="#D5A52A"/>
          <circle cx="21" cy="46" r="3" fill="#D5A52A"/>
          <path d="M30 22H49M30 34H49M30 46H40" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round"/>
          <circle cx="56" cy="53" r="14" fill="#FFFFFF" stroke="#D5A52A" strokeWidth="4"/>
          <path d="M66 63L76 73" stroke="#D5A52A" strokeWidth="5" strokeLinecap="round"/>
        </svg>
      )
  }
}

function SectionArrow() {
  return (
    <ArrowUpRight
      aria-hidden="true"
      className="size-4 shrink-0 text-[#C58F1C] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
    />
  )
}

export default function PropertyTools() {
  return (
    <section
      id="property-tools"
      aria-labelledby="property-tools-heading"
      className="relative isolate overflow-hidden bg-white py-2 font-sans sm:py-3"
    >
      <div
        aria-hidden="true"
        className="hidden"
      >
        <div className="absolute -top-40 -left-40 size-72 rounded-full border-[22px] border-[#F5E5BD]/40"/>
        <div className="absolute -bottom-48 -right-36 size-80 rounded-full border-[25px] border-[#F5E5BD]/40"/>
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto mb-5 max-w-[1200px] text-center sm:mb-6">
  <div className="flex items-center justify-center gap-3">
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
    <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">Property Tools</p>
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
  </div>
  <h2 id="property-tools-heading" className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]">
    Everything you need, in{" "}
    <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
      one place.
      <svg aria-hidden="true" viewBox="0 0 210 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]" fill="none">
        <path d="M5 10C65 2 146 2 205 9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </span>
  </h2>
  <p className="pv-home-section-description mx-auto mt-1.5 max-w-[950px] text-[12px] leading-5 text-[#64748B] sm:text-[14px]">
    Discover projects, explore locations and use helpful tools to make smarter property decisions.
  </p>
</div>
<div className="mb-3 flex justify-center md:justify-end">

</div>
{/* Featured project card and six tools */}
        <div className="grid gap-3 lg:grid-cols-[1.05fr_1.95fr] lg:gap-4">

          <Link
            href="/portal/projects"
            className="group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#153B60] via-[#102B4D] to-[#081A33] p-5 text-white shadow-[0_10px_25px_rgba(11,31,58,.14)] transition-[transform,box-shadow] duration-200 hover:shadow-[0_18px_35px_rgba(11,31,58,.23)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] active:scale-[.99] motion-reduce:transform-none sm:p-6"
          >
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div className="flex size-12 items-center justify-center rounded-xl bg-white/10 shadow-md">
                <ToolIcon type="projects" className="size-10"/>
              </div>
              <span className="rounded-full border border-[#D5A52A]/80 bg-white/10 px-3 py-1 text-[9px] font-bold uppercase text-white">
                Featured Tool
              </span>
            </div>

            <div className="relative z-10 mt-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F0BF4A]">
                New Projects
              </p>
              <h3 className="mt-2 max-w-[390px] text-[23px] font-extrabold leading-[1.12] tracking-tight sm:text-[27px]">
                Discover Pakistan&apos;s upcoming property projects.
              </h3>
              <p className="mt-3 max-w-[335px] text-[12px] leading-5 text-white/80">
                Explore residential and commercial developments and find opportunities before everyone else.
              </p>
            </div>

            {/* Decorative skyline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 220 130"
              fill="none"
              className="pointer-events-none absolute bottom-0 right-0 h-[125px] w-[200px] opacity-75"
            >
              <path d="M3 127H218M55 127V65l28-16v78M84 127V30l30-21v118M116 127V58l26-13v82M144 127V73l23-10v64M169 127V88l20-9v48" stroke="#E8B13A" strokeWidth="2.5"/>
              <path d="M64 78h10M64 91h10M95 39h10M95 55h10M95 71h10M127 70h8M127 84h8M152 88h8" stroke="#E8B13A" strokeWidth="3"/>
              <path d="M2 130Q100 91 220 130" fill="#D5A52A" fillOpacity=".22"/>
            </svg>

            <div className="relative z-10 mt-auto flex items-center gap-3 pt-6">
              <span className="text-[13px] font-bold">Explore Projects</span>
              <span className="flex size-9 items-center justify-center rounded-full bg-[#D5A52A] text-[#0B1F3A] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-0.5">
                <ArrowUpRight className="size-5"/>
              </span>
            </div>
          </Link>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
            {tools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className={`group relative flex min-h-[142px] min-w-0 flex-col overflow-hidden rounded-2xl border bg-white p-3 shadow-[0_6px_16px_rgba(15,23,42,.05)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[#D5A52A] hover:shadow-[0_12px_25px_rgba(15,23,42,.11)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] active:scale-[.98] motion-reduce:transform-none sm:p-4 ${
                  tool.featured
                    ? "border-[#E5BC5B]"
                    : "border-[#E0E5ED]"
                }`}
              >
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-8 size-[72px] rounded-full bg-[#FBF4E6]"/>

                <div className="relative flex items-start justify-between gap-2">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-transparent transition-transform duration-200 group-hover:scale-105">
                    <ToolIcon type={tool.icon} className="size-10"/>
                  </div>

                  <span className="max-w-[80px] truncate rounded-full bg-[#F0F3F7] px-2 py-1 text-[8px] font-bold uppercase tracking-wide text-[#344B65] sm:max-w-none sm:text-[9px]">
                    {tool.badge}
                  </span>
                </div>

                <h3 className="relative mt-3 text-[13px] font-extrabold leading-5 text-[#0B1F3A] sm:text-[15px]">
                  {tool.title}
                </h3>

                <p className="relative mt-1 text-[10px] leading-[17px] text-[#64748B] sm:text-[11px] sm:leading-[18px]">
                  {tool.description}
                </p>

                <div className="relative mt-auto flex items-center justify-between gap-2 pt-3">
                  <span className="text-[10px] font-bold text-[#096347] sm:text-[11px]">
                    {tool.icon === "search" ? "Start Searching" : "Open Tool"}
                  </span>
                  <SectionArrow />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Standard section action - below cards */}
        <div className="mt-4 flex justify-center sm:mt-6">
          <Link
            href="/tools"
            className="pv-home-action group inline-flex min-h-11 w-full max-w-[280px] items-center justify-center gap-2 rounded-[16px] border border-[#D5A52A] px-5 py-2 text-center text-[13px] font-semibold text-[#0B1F3A] shadow-sm sm:min-h-12 sm:min-w-[240px] sm:text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
          >
            Explore All Property Tools
            <SectionArrow />
          </Link>
        </div>
      </div>
    </section>
  )
}