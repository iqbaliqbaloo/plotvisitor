"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, House, KeyRound, MapPin } from "lucide-react"

type Mode = "Buy" | "Rent"
type CategoryIcon = "house" | "apartment" | "plot" | "commercial"

const categories = [
  {
    title: "Houses",
    icon: "house" as CategoryIcon,
    buySubtitle: "Family homes",
    rentSubtitle: "Homes for rent",
    type: "House",
  },
  {
    title: "Apartments",
    icon: "apartment" as CategoryIcon,
    buySubtitle: "Modern living",
    rentSubtitle: "Apartments for rent",
    type: "Apartment",
  },
  {
    title: "Plots",
    icon: "plot" as CategoryIcon,
    buySubtitle: "Build & invest",
    rentSubtitle: "Explore plots",
    type: "Plot",
  },
  {
    title: "Commercial",
    icon: "commercial" as CategoryIcon,
    buySubtitle: "Business spaces",
    rentSubtitle: "Offices & shops",
    type: "Commercial",
  },
]

const locations = [
  {
    label: "DHA Lahore",
    href: "/portal/properties/search?q=DHA%20Lahore",
  },
  {
    label: "Bahria Town",
    href: "/portal/properties/search?q=Bahria%20Town",
  },
  {
    label: "Gulberg",
    href: "/portal/properties/search?q=Gulberg",
  },
  {
    label: "Islamabad",
    href: "/portal/properties/search?city=Islamabad",
  },
]

/* Original multicolor vector icons.
   No photographs, external images, or new dependencies. */
export function PropertyIcon({ type }: { type: CategoryIcon }) {
  const common = "size-10"

  if (type === "house") {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={common} aria-hidden="true">
        <path d="M15 49 50 18l35 31" stroke="#D5A52A" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M23 47v36h54V47L50 24 23 47Z" fill="#102B4D"/>
        <path d="M18 50 50 22l32 28" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M47 59h13v24H47z" fill="#D5A52A"/>
        <rect x="31" y="54" width="11" height="11" rx="1" fill="#FFFFFF"/>
        <rect x="62" y="54" width="9" height="11" rx="1" fill="#FFFFFF"/>
        <path d="M20 83h62" stroke="#D5A52A" strokeWidth="4" strokeLinecap="round"/>
        <path d="M11 83c-5-7-1-13 5-13 3-10 15-7 16 2 8 2 8 11 4 11H11Z" fill="#102B4D"/>
        <path d="M77 83c-7-6-2-13 5-12 3-9 14-6 14 3 5 4 3 9 0 9H77Z" fill="#102B4D"/>
        <path d="M64 22h8v15l-8-7V22Z" fill="#102B4D"/>
      </svg>
    )
  }

  if (type === "apartment") {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={common} aria-hidden="true">
        <path d="M9 42 30 35v48H9V42Z" fill="#D5A52A"/>
        <path d="M30 29 57 17l24 12v54H30V29Z" fill="#102B4D"/>
        <path d="M57 17v66h24V29L57 17Z" fill="#102B4D"/>
        <path d="M81 42 94 37v46H81V42Z" fill="#D5A52A"/>
        
        <rect x="37" y="34" width="7" height="10" rx="1" fill="#F2C75E"/>
        <rect x="48" y="30" width="6" height="11" rx="1" fill="#FFFFFF"/>
        <rect x="37" y="50" width="7" height="10" rx="1" fill="#FFFFFF"/>
        <rect x="48" y="47" width="6" height="11" rx="1" fill="#F2C75E"/>
        <rect x="37" y="65" width="7" height="10" rx="1" fill="#F2C75E"/>
        <rect x="64" y="34" width="7" height="10" rx="1" fill="#FFFFFF"/>
        <rect x="64" y="50" width="7" height="10" rx="1" fill="#F2C75E"/>
        <rect x="64" y="66" width="7" height="10" rx="1" fill="#FFFFFF"/>
        <rect x="15" y="47" width="7" height="8" rx="1" fill="#FFFFFF"/>
        <rect x="15" y="61" width="7" height="8" rx="1" fill="#FFFFFF"/>
        <rect x="85" y="50" width="5" height="8" fill="#FFFFFF"/>
        <rect x="85" y="63" width="5" height="8" fill="#FFFFFF"/>
        <path d="M5 84h90" stroke="#D5A52A" strokeWidth="4" strokeLinecap="round"/>
        <path d="M5 84c-4-7 0-13 7-11 3-10 13-7 14 2 7 1 7 9 4 9H5ZM77 84c-4-7 0-13 7-11 4-8 12-5 13 3 5 2 4 8 1 8H77Z" fill="#102B4D"/>
      </svg>
    )
  }

  if (type === "plot") {
    return (
      <svg viewBox="0 0 100 100" fill="none" className={common} aria-hidden="true">
        <path d="m10 61 52-17 27 17-51 22-28-22Z" fill="#D5A52A" stroke="#D5A52A" strokeWidth="3" strokeLinejoin="round"/>
        <path d="m14 58 49-15 22 16-47 19-24-20Z" fill="#102B4D"/>
        <path d="m32 52 24 19M56 45l17 20M25 67l49-18" stroke="#FFFFFF" strokeWidth="3"/>
        <path d="M51 36c0-13 9-22 21-22s21 9 21 22c0 12-21 36-21 36S51 48 51 36Z" fill="#D5A52A"/>
        <circle cx="72" cy="35" r="8" fill="#FFFFFF"/>
        <path d="m10 61 28 22 51-22" stroke="#102B4D" strokeWidth="3" strokeLinejoin="round"/>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 100 100" fill="none" className={common} aria-hidden="true">
      <path d="M17 38 47 24v59H17V38Z" fill="#102B4D"/>
      <path d="M47 23 80 36v47H47V23Z" fill="#D5A52A"/>
      <path d="M17 38 47 24l33 12" stroke="#102B4D" strokeWidth="5" strokeLinejoin="round"/>
      <path d="M12 84h76" stroke="#D5A52A" strokeWidth="5" strokeLinecap="round"/>
      <path d="m26 42 13-6v8l-13 5v-7ZM26 55l13-5v8l-13 5v-8ZM26 68l13-5v8l-13 5v-8Z" fill="#FFFFFF"/>
      <path d="m56 39 16 6v7l-16-5v-8ZM56 53l16 5v7l-16-5v-7ZM56 67l16 5v7l-16-5v-7Z" fill="#FFFFFF"/>
      <path d="M43 83V67h12v16" fill="#102B4D"/>
      <path d="M9 84c-4-7 0-13 7-11 4-8 13-5 14 4 5 1 6 7 3 7H9ZM72 84c-4-7 0-13 7-11 4-8 13-5 14 4 5 1 6 7 3 7H72Z" fill="#102B4D"/>
    </svg>
  )
}

export default function QuickCategories() {
  const [mode, setMode] = useState<Mode>("Buy")

  return (
    <section data-pv-compact-browse="v2"
      aria-labelledby="browse-properties-heading"
      className="relative isolate overflow-hidden bg-white pt-2 pb-1 font-sans sm:pt-3 sm:pb-2"
    >
      <style>{`
        /* PV_PROPERTY_HOVER_LOCAL_V2 */
        /* PV_PROPERTY_CARD_STABLE_WHITE_ART_V1 */

        .pv-property-hover-card {
          position: relative !important;
          isolation: isolate;
          background-color: #FFFFFF !important;
          color: #0B1F3A !important;
          transform: none !important;
          transition:
            background-color 300ms ease,
            border-color 300ms ease,
            color 300ms ease !important;
        }

        /* Hide old quarter-circle decoration */
        .pv-property-hover-card > div[aria-hidden="true"] {
          display: none !important;
        }

        /* Put the illustration in the card background */
        .pv-property-hover-card .pv-property-hover-art {
          position: absolute !important;
          left: auto !important;
          top: auto !important;
          right: 5px !important;
          bottom: 0 !important;
          width: 130px !important;
          height: 115px !important;
          padding: 0 !important;
          margin: 0 !important;
          border-radius: 0 !important;
          background: transparent !important;
          opacity: 0.14 !important;
          filter: none !important;
          transform: none !important;
          pointer-events: none !important;
          z-index: 1;
          transition:
            opacity 300ms ease,
            color 300ms ease !important;
        }

        .pv-property-hover-art svg {
          width: 100% !important;
          height: 100% !important;
          color: #8390A1 !important;
        }

        /* Turn multicolor icons into subtle outlines */
        .pv-property-hover-art svg :is(
          path, rect, circle, polygon, line,
          polyline, ellipse
        ) {
          fill: none !important;
          stroke: currentColor !important;
          stroke-width: 2.4px;
        }

        .pv-property-hover-card .pv-property-hover-copy {
          position: relative !important;
          z-index: 2;
          max-width: calc(100% - 72px);
        }

        .pv-property-hover-card .pv-property-hover-copy h3 {
          color: #0B1F3A !important;
          transition: color 300ms ease;
        }

        .pv-property-hover-card .pv-property-hover-copy p {
          color: #64748B !important;
          transition: color 300ms ease;
        }

        /* Navy card, white text, gold illustration */
        .pv-property-hover-card:hover,
        .pv-property-hover-card:focus-visible {
          background-color: #0B1F3A !important;
          border-color: #0B1F3A !important;
          color: white !important;
          transform: none !important;
          box-shadow: none !important;
        }

        .pv-property-hover-card:hover .pv-property-hover-art,
        .pv-property-hover-card:focus-visible .pv-property-hover-art {
          opacity: 0.95 !important;
          color: #FFFFFF !important;
        }

        .pv-property-hover-card:hover .pv-property-hover-art svg,
        .pv-property-hover-card:focus-visible .pv-property-hover-art svg {
          color: #FFFFFF !important;
        }

        .pv-property-hover-card:hover .pv-property-hover-copy h3,
        .pv-property-hover-card:focus-visible .pv-property-hover-copy h3 {
          color: white !important;
        }

        .pv-property-hover-card:hover .pv-property-hover-copy p,
        .pv-property-hover-card:focus-visible .pv-property-hover-copy p {
          color: #F0C65C !important;
        }

        .pv-property-hover-card:hover > svg,
        .pv-property-hover-card:focus-visible > svg {
          color: #D5A52A !important;
        }

        @media (max-width: 639px) {
          .pv-property-hover-card .pv-property-hover-art {
            width: 90px !important;
            height: 90px !important;
            right: 0 !important;
          }

          .pv-property-hover-card .pv-property-hover-copy {
            max-width: calc(100% - 35px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pv-property-hover-card,
          .pv-property-hover-card * {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Soft background design */}
      <div aria-hidden="true" className="hidden">
        <div className="absolute -left-52 -top-64 size-[490px] rotate-[-25deg] rounded-[40%] border-[30px] border-[#F7EBD3]/55" />
        <div className="absolute -right-56 -bottom-72 size-[500px] rotate-[-25deg] rounded-[40%] border-[36px] border-[#F7EBD3]/55" />
        <div className="absolute -left-32 top-4 size-[200px] rounded-full bg-[#F7E3BB]/20 blur-3xl" />
        <div className="absolute -right-28 bottom-0 size-[250px] rounded-full bg-[#F6DFB0]/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section heading */}
        <div className="mx-auto max-w-[1200px] text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-7 bg-[#D5A52A] sm:w-12" />
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">
              Browse Properties
            </p>
            <span className="h-px w-7 bg-[#D5A52A] sm:w-12" />
          </div>

          <h2
            id="browse-properties-heading"
            className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]"
          >
            Find the right property for your{" "}
            <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
              next move
              <svg
                aria-hidden="true"
                viewBox="0 0 210 14"
                preserveAspectRatio="none"
                className="absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]"
                fill="none"
              >
                <path
                  d="M5 10C65 2 146 2 205 9"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="pv-home-section-description mx-auto mt-1.5 max-w-[950px] text-[12px] leading-5 text-[#64748B] sm:text-[14px]">
            Choose what you want to buy or rent, then explore verified
            listings across Pakistan&apos;s top locations.
          </p>
        </div>

        {/* Buy / Rent */}
        <div className="mt-2 flex justify-center">
          <div
            role="group"
            aria-label="Property purpose"
            className="inline-grid grid-cols-2 rounded-full border border-[#E3E7ED] bg-[#F1F3F7] p-1 shadow-[0_7px_20px_rgba(11,31,58,.08)]"
          >
            {(["Buy", "Rent"] as Mode[]).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
                className={`inline-flex min-w-[90px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-bold transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] motion-reduce:transition-none sm:min-w-[105px] ${
                  mode === item
                    ? "bg-[#0B1F3A] text-white shadow-[0_5px_18px_rgba(11,31,58,.22)]"
                    : "text-[#0B1F3A] hover:bg-white"
                }`}
              >
                {item === "Buy" ? (
                  <House className={`size-5 ${mode === item ? "text-[#E7B544]" : ""}`} aria-hidden="true" />
                ) : (
                  <KeyRound className={`size-5 ${mode === item ? "text-[#E7B544]" : ""}`} aria-hidden="true" />
                )}
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Four compact cards */}
        <div className="mt-2 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-4">
          {categories.map((category) => (
            <Link
              key={category.title}
              href={`/portal/properties/search?purpose=${mode === "Buy" ? "Sale" : "Rent"}&propertyType=${category.type}`}
              className="pv-property-hover-card group relative flex h-[112px] min-w-0 items-center gap-2.5 overflow-hidden rounded-2xl border border-[#DCE3EC] bg-white px-3 shadow-[0_9px_22px_rgba(15,23,42,.06)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[#D5A52A] hover:shadow-[0_15px_30px_rgba(15,23,42,.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] motion-reduce:transform-none sm:h-[120px] sm:px-3.5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-9 -right-9 size-20 rounded-full border border-[#EAC971]/70 bg-[#FBF4E5]/70 transition-transform duration-300 group-hover:scale-125"
              />

              <div className="pv-property-hover-art relative z-10 flex size-[48px] shrink-0 items-center justify-center rounded-[13px] bg-[#FBF6EA] transition-transform duration-200 group-hover:scale-105 sm:size-[54px]">
                <PropertyIcon type={category.icon} />
              </div>

              <div className="pv-property-hover-copy relative z-10 min-w-0">
                <h3 className="text-[15px] font-extrabold tracking-tight text-[#0B1F3A] sm:text-[16px]">
                  {category.title}
                </h3>
                <p className="mt-0.5 text-[10px] leading-4 text-[#66758B] sm:text-[12px]">
                  {mode === "Buy" ? category.buySubtitle : category.rentSubtitle}
                </p>
              </div>

              <ArrowRight
                aria-hidden="true"
                className="absolute right-3 top-3 size-4 text-[#41536A] transition-[transform,color] duration-200 group-hover:translate-x-1 group-hover:text-[#C5962B]"
              />
            </Link>
          ))}
        </div>

        {/* Popular Locations */}
        <div className="mt-2 rounded-2xl border border-[#DEE4EC] bg-[#F9FAFC]/95 px-4 py-3 shadow-[0_8px_22px_rgba(15,23,42,.05)] sm:px-6">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex min-w-0 items-center gap-4">
              <MapPin className="size-6 shrink-0 text-[#D5A52A] sm:size-7" strokeWidth={2.6} aria-hidden="true" />

              <span aria-hidden="true" className="h-9 w-[2px] shrink-0 bg-[#D5A52A]" />

              <div>
                <h3 className="text-[16px] font-bold text-[#0B1F3A] sm:text-[16px]">
                  Popular Locations
                </h3>
                <p className="mt-1 text-[11px] leading-5 text-[#65738A] sm:text-[13px]">
                  Start with areas buyers and renters search most.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 min-[550px]:flex min-[550px]:flex-wrap">
              {locations.map((location) => (
                <Link
                  key={location.label}
                  href={location.href}
                  className="rounded-full border border-[#DAE0E9] bg-white px-3 py-2 text-center text-[11px] font-semibold text-[#0B1F3A] shadow-[0_4px_10px_rgba(15,23,42,.06)] transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#D5A52A] hover:bg-[#FFF8EB] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] active:scale-[.97] motion-reduce:transform-none sm:px-5 sm:text-[13px]"
                >
                  {location.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Main button */}
        <div className="mt-2 flex justify-center">
          <Link
            href="/portal/properties"
            className="pv-home-action group inline-flex min-h-11 w-full max-w-[280px] items-center justify-center gap-2 rounded-[16px] border border-[#D5A52A] px-5 py-2 text-center text-[13px] font-semibold text-[#0B1F3A] shadow-sm sm:min-h-12 sm:min-w-[240px] sm:text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
          >
            View All Properties
            <ArrowRight className="size-5 text-[#E9B640] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
          </Link>
        </div>

      </div>
    </section>
  )
}