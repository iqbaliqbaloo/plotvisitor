import {
  BadgeCheck,
  CheckCircle2,
  UsersRound,
} from "lucide-react"

// PV_WHY_PREMIUM_V1
// Only section presentation changed. All five original
// feature titles, descriptions and confidence messages preserved.

type IconKind =
  | "verified"
  | "dealer"
  | "price"
  | "calendar"
  | "security"

const features: {
  icon: IconKind
  title: string
  body: string
}[] = [
  {
    icon: "verified",
    title: "Verified Listings",
    body: "Every property is verified before publishing",
  },
  {
    icon: "dealer",
    title: "Trusted Dealers",
    body: "Connect with trusted & verified dealers",
  },
  {
    icon: "price",
    title: "Transparent Deals",
    body: "Clear prices, no hidden charges",
  },
  {
    icon: "calendar",
    title: "Easy Visit Scheduling",
    body: "Schedule visits with just a tap",
  },
  {
    icon: "security",
    title: "Secure & Safe",
    body: "Property decisions with more confidence",
  },
]

function FeatureIllustration({ kind }: { kind: IconKind }) {
  return (
    <svg
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      className="size-10"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={`pvGold-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2C75E" />
          <stop offset="52%" stopColor="#D5A52A" />
          <stop offset="100%" stopColor="#D5A52A" />
        </linearGradient>
        <linearGradient id={`pvNavy-${kind}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#102B4D" />
          <stop offset="100%" stopColor="#102B4D" />
        </linearGradient>
      </defs>

      {kind === "verified" && (
        <>
          <path d="M13 7H44L59 22V64H13Z" fill="#102B4D" stroke="#D5A52A" strokeWidth="2.5"/>
          <path d="M44 7V22H59M23 30H46M23 40H40M23 50H34" stroke="#FFFFFF" strokeWidth="3"/>
          <circle cx="54" cy="53" r="15" fill="#D5A52A" stroke="#FFFFFF" strokeWidth="2"/>
          <path d="M47 53L52 58 61 48" stroke="#102B4D" strokeWidth="3.5"/>
        </>
      )}

      {kind === "dealer" && (
        <>
          <circle cx="33" cy="19" r="12"
            fill={`url(#pvNavy-${kind})`} stroke="#D5A52A" strokeWidth="2"/>
          <path d="M12 58c0-15 9-23 21-23s21 8 21 23v5H12v-5Z"
            fill={`url(#pvNavy-${kind})`}/>
          <path d="m27 36 6 6 6-6-6 22-6-22Z"
            fill="#F2C75E"/>
          <circle cx="53" cy="51" r="16"
            fill={`url(#pvGold-${kind})`} stroke="#FFFFFF" strokeWidth="2"/>
          <path d="m46 51 5 5 10-11"
            stroke="#102B4D" strokeWidth="3.5"/>
        </>
      )}

      {kind === "price" && (
        <>
          <path d="M6 22L18 12 29 25 16 48 5 39Z" fill="#102B4D"/>
          <path d="M66 22L54 12 43 25 56 48 67 39Z" fill="#D5A52A"/>
          <path d="M19 43L30 25 40 22 56 43 40 60 19 43Z" fill="#F2C75E" stroke="#102B4D" strokeWidth="2.5"/>
          <path d="M30 25L25 36 31 40 40 31 54 44M29 49L39 58M37 43L48 53" stroke="#102B4D" strokeWidth="3" fill="none"/>
        </>
      )}

      {kind === "calendar" && (
        <>
          <rect x="8" y="14" width="56" height="51" rx="7"
            fill="#FFFFFF" stroke="#102B4D" strokeWidth="3"/>
          <path d="M8 29h56V20c0-3-3-6-6-6H14c-3 0-6 3-6 6v9Z"
            fill={`url(#pvGold-${kind})`}
            stroke="#102B4D" strokeWidth="2"/>
          <path d="M23 8v15M49 8v15"
            stroke="#102B4D" strokeWidth="5"/>
          <path d="m23 46 9 9 19-19"
            stroke="#D5A52A" strokeWidth="6"/>
        </>
      )}

      {kind === "security" && (
        <>
          <path d="M36 5 61 15v19c0 18-11 28-25 34C22 62 11 52 11 34V15L36 5Z"
            fill={`url(#pvGold-${kind})`}
            stroke="#D5A52A" strokeWidth="2.5"/>
          <path d="M36 12 54 19v16c0 12-7 20-18 26-11-6-18-14-18-26V19l18-7Z"
            fill={`url(#pvNavy-${kind})`}/>
          <rect x="26" y="33" width="20" height="18" rx="3"
            fill="#F2C75E" stroke="#F2C75E" strokeWidth="1.5"/>
          <path d="M30 33v-5a6 6 0 0 1 12 0v5"
            stroke="#F2C75E" strokeWidth="3"/>
          <circle cx="36" cy="40" r="2.5" fill="#102B4D"/>
          <path d="M36 42v4" stroke="#102B4D" strokeWidth="2"/>
        </>
      )}
    </svg>
  )
}

function Skyline() {
  return (
    <svg
      viewBox="0 0 260 110"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 right-0 h-full w-[270px] opacity-[0.15]"
    >
      <g fill="#9BB2C9">
        <path d="M0 110V78h18V60h24v50H0ZM46 110V47h25V28h18v82H46ZM93 110V66h24V45h17v65H93ZM139 110V52h19V18h22v92h-41ZM186 110V67h18V37h22v73h-40ZM230 110V54h20v56h-20Z"/>
      </g>
      <g stroke="#0B1F3A" strokeWidth="3">
        <path d="M55 61h7m-7 12h7m-7 12h7m-7 12h7M151 40h8m-8 13h8m-8 13h8M195 75h8m-8 12h8"/>
      </g>
    </svg>
  )
}

export default function WhyPlotVisitor() {
  return (
    <section
      aria-labelledby="why-plotvisitor-heading"
      className="relative overflow-hidden bg-white py-4 sm:py-5"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto mb-5 max-w-[1200px] text-center sm:mb-6">
  <div className="flex items-center justify-center gap-3">
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
    <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">Why PlotVisitor</p>
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
  </div>
  <h2 id="why-plotvisitor-heading" className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]">
    Property search you can{" "}
    <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
      trust.
      <svg aria-hidden="true" viewBox="0 0 210 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]" fill="none">
        <path d="M5 10C65 2 146 2 205 9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </span>
  </h2>
  <p className="pv-home-section-description mx-auto mt-1.5 max-w-[950px] text-[12px] leading-5 text-[#64748B] sm:text-[14px]">
    We make every step of your property journey simpler, clearer and more reliable.
  </p>
</div>
{/* Five cards, single row on desktop */}
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-5">
          {features.map((item, index) => (
            <div
              key={item.title}
              className={`group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white p-4 shadow-[0_3px_12px_rgba(11,31,58,0.07)] transition-[background-color,border-color,color] duration-300 hover:border-[#D5A52A] hover:bg-[#0B1F3A] sm:p-4 max-sm:last:col-span-2 ${"border-[#DEE5EE]"}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-transparent">
                  <FeatureIllustration kind={item.icon} />
                </div>

                <span className="text-[30px] font-black leading-none text-[#E1E6EE] transition-colors duration-300 group-hover:text-white/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              <h3 className="mt-3 min-h-[21px] text-[14px] font-extrabold leading-[1.35] text-[#0B1F3A] transition-colors duration-300 group-hover:text-white sm:text-[15px]">
                {item.title}
              </h3>

              <p className="mt-1.5 min-h-[48px] text-[12px] leading-[1.55] text-[#60748E] transition-colors duration-300 group-hover:text-[#E2E8F0]">
                {item.body}
              </p>

              <div className="mt-3 border-t border-[#E4E9F0] pt-3 transition-colors duration-300 group-hover:border-white/25">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#087646] transition-colors duration-300 group-hover:text-[#F1C85B]">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true"/>
                  <span>PlotVisitor Standard</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Confidence banner */}
        <div className="relative mt-4 overflow-hidden rounded-2xl bg-[#0B1F3A] px-4 py-4 text-white sm:px-6">
          <Skyline />

          <div className="relative z-10 grid items-center gap-4 md:grid-cols-[1.5fr_0.65fr_0.65fr]">
            <div className="border-l-[4px] border-[#D5A52A] pl-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-[#D5A52A] sm:text-[12px]">
                Built for Confidence
              </p>
              <h3 className="mt-1 text-[18px] font-extrabold leading-tight sm:text-[21px]">
                Search less. Verify more. Decide better.
              </h3>
            </div>

            <div className="flex items-center gap-3 border-t border-white/15 pt-3 md:border-l md:border-t-0 md:border-[#D5A52A] md:pl-5 md:pt-0">
              <BadgeCheck className="size-8 shrink-0 text-[#D5A52A]" aria-hidden="true"/>
              <span className="text-[17px] font-extrabold sm:text-[19px]">
                Verified First
              </span>
            </div>

            <div className="flex items-center gap-3 border-t border-white/15 pt-3 md:border-l md:border-t-0 md:border-[#D5A52A] md:pl-5 md:pt-0">
              <UsersRound className="size-8 shrink-0 text-[#D5A52A]" aria-hidden="true"/>
              <span className="text-[17px] font-extrabold sm:text-[19px]">
                With You
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}