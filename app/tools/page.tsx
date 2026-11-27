/* PV_TOOLS_HOMEPAGE_ICONS_V1 */
import type { Metadata } from "next"
import Link from "next/link"
import PlannedToolIcon from "@/components/tools/PlannedToolIcon"
import { ToolIcon } from "@/components/landing/PropertyTools"
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Property Tools & Calculators | Plot Visitor",
  description:
    "Explore Plot Visitor property tools, including construction cost estimates, home loan calculations, area guides, plot finding and property market trends in Pakistan.",
}

const tools = [
  {
    title: "Construction Cost",
    description: "Estimate construction expenses and plan your building budget.",
    href: "/tools/construction-cost",
    category: "Calculator",
    icon: "calculator",
  },
  {
    title: "Home Loan",
    description: "Explore financing, monthly installments and affordability.",
    href: "/tools/home-loan",
    category: "Finance",
    icon: "loan",
  },
  {
    title: "Area Guide",
    description: "Discover neighborhoods and explore property locations.",
    href: "/tools/area-guide",
    category: "Explore",
    icon: "area",
  },
  {
    title: "Plot Finder",
    description: "Find plots by city, location and property requirements.",
    href: "/tools/plot-finder",
    category: "Search",
    icon: "plot",
  },
  {
    title: "Property Trends",
    description: "Explore market activity, asking prices and area comparisons.",
    href: "/tools/property-trends",
    category: "Insights",
    icon: "explorer",
  },
  {
    title: "Smart Property Search",
    description: "Use filters to discover properties that match your needs.",
    href: "/portal/properties/search",
    category: "Search",
    icon: "search",
  },
  {
    title: "Property Explorer",
    description: "Explore available property information and discover listings.",
    href: "/tools/property-explorer",
    category: "Explore",
    icon: "compass",
  },
] as const

/* PV_PLANNED_TOOLS_V1 */
const plannedTools = [
  {
    title: "Area Unit Converter",
    description: "Convert Marla, Kanal, square feet, square yards and other area units.",
    category: "Converter",
    icon: "units",
    href: "/tools/area-unit-converter",
  },
  {
    title: "Property Index",
    description: "Explore property price indices and location-based market insights.",
    category: "Market Insights",
    icon: "index",
    href: "/tools/property-index",
  },
  
  {
    title: "Punjab DC Rate Calculator",
    description: "Calculate valuations using verified Punjab DC rate information.",
    category: "Calculator",
    icon: "dc-calculator",
    href: "/tools/punjab-dc-rate-calculator",
  },
  
  
] as const
export default function PropertyToolsHubPage() {
  return (
    <main className="min-h-screen bg-[#F8FAFD] pb-24 text-[#102B4D]">
      <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500">
          <Link href="/" className="hover:text-[#B58A2A]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-[#102B4D]">Property Tools</span>
        </nav>

        <section className="relative overflow-hidden rounded-[26px] bg-[#102B4D] px-5 py-9 text-white sm:px-10 sm:py-12">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#E8B84A]">
              Plot Visitor Property Tools
            </p>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              All Property Tools in One Place
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
              Calculate costs, explore financing, discover neighborhoods
              and search for properties with tools designed for Pakistan.
            </p>

            <a
              href="#all-property-tools"
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#E0B345] px-5 py-3 text-sm font-bold text-[#102B4D] transition-colors hover:bg-[#F2C967]"
            >
              Explore All Tools
              <ArrowRight className="size-4" />
            </a>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-20 size-64 rounded-full border-[45px] border-[#D6A32C]/20 sm:size-80"
          />
        </section>

        <section id="all-property-tools" className="scroll-mt-24 pt-10 sm:pt-14">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#B58A2A]">
              Explore Tools
            </p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              Choose What You Need
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Select any tool to open its existing dedicated page.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {tools.map((tool) => {

              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex min-w-0 flex-col rounded-2xl border border-[#E0E6EF] bg-white p-3 shadow-[0_5px_18px_rgba(16,43,77,0.04)] transition-[border-color,box-shadow,background-color] duration-200 hover:border-[#D5A52A] hover:bg-[#FFFEFA] hover:shadow-[0_10px_24px_rgba(16,43,77,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58A2A] sm:min-h-[235px] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-transparent sm:size-12">
                      {tool.icon === "compass" ? <Compass className="size-5 sm:size-6" /> : <ToolIcon type={tool.icon} className="size-9 sm:size-10" />}
                    </span>

                    <ArrowUpRight className="size-4 shrink-0 text-[#B58A2A]" />
                  </div>

                  <div className="mt-4 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#B58A2A]">
                      {tool.category}
                    </p>
                    <h3 className="mt-1 text-sm font-bold leading-5 sm:text-lg sm:leading-6">
                      {tool.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                      {tool.description}
                    </p>
                  </div>

                  <span className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-bold text-[#0C6242] sm:text-sm">
                    Open Tool
                    <ArrowRight className="size-4" />
                  </span>
                </Link>
              )
            })}
          
            {plannedTools.map((tool) => {
              const isReady = true

              const card = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-transparent sm:size-12">
                      <PlannedToolIcon
                        type={tool.icon}
                        className="size-9 sm:size-10"
                      />
                    </span>
                    <span className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${
                      isReady
                        ? "bg-[#E9F7EE] text-[#0C6242]"
                        : "bg-[#FFF6DE] text-[#98701C]"
                    }`}>
                      {isReady ? "Available" : "Soon"}
                    </span>
                  </div>

                  <div className="mt-4 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-[#B58A2A]">
                      {tool.category}
                    </p>
                    <h3 className="mt-1 text-sm font-bold leading-5 text-[#102B4D] sm:text-lg sm:leading-6">
                      {tool.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
                      {tool.description}
                    </p>
                  </div>

                  <span className={`mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold sm:text-sm ${
                    isReady ? "text-[#0C6242]" : "text-slate-500"
                  }`}>
                    {isReady ? (
                      <>
                        Open Tool
                        <ArrowRight className="size-4" />
                      </>
                    ) : "Coming Soon"}
                  </span>
                </>
              )

              return isReady ? (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group flex min-w-0 flex-col rounded-2xl border border-[#E0E6EF] bg-white p-3 shadow-[0_5px_18px_rgba(16,43,77,0.04)] transition-[border-color,box-shadow] duration-200 hover:border-[#D5A52A] hover:shadow-lg sm:min-h-[235px] sm:p-5"
                >
                  {card}
                </Link>
              ) : (
                <article
                  key={tool.title}
                  className="flex min-w-0 flex-col rounded-2xl border border-[#E0E6EF] bg-white p-3 shadow-[0_5px_18px_rgba(16,43,77,0.04)] sm:min-h-[235px] sm:p-5"
                >
                  {card}
                </article>
              )
            })}
          </div>
        </section>
        <section className="mt-10 rounded-2xl border border-[#E0E6EF] bg-white px-5 py-6 text-center sm:mt-14 sm:px-8">
          <h2 className="text-lg font-bold sm:text-xl">
            Looking for property listings?
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            You can still visit the main property portal to browse listings.
          </p>
          <Link
            href="/portal/properties"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D5A52A] px-5 py-2.5 text-sm font-bold text-[#102B4D] transition-colors hover:bg-[#FFF6DF]"
          >
            Browse Properties
            <ArrowUpRight className="size-4" />
          </Link>
        </section>
      </div>
    </main>
  )
}