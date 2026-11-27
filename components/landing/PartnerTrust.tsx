import Image from "next/image"

import { BadgeCheck, ShieldCheck, Users } from "lucide-react"

const badges = [
  {
    icon: ShieldCheck,
    text: "Verified property listings",
  },
  {
    icon: Users,
    text: "Registered dealers & agents",
  },
  {
    icon: BadgeCheck,
    text: "Secure subscription & payments",
  },
]

const PartnerTrust = () => {
  return (
    <section className="w-full bg-gradient-to-b from-[#F5F7FA] via-[#FBF9F2] to-[#FFF8E5] py-16 md:py-10">
      <div className="mx-auto w-full px-5 sm:px-8 md:px-[7vw] lg:px-[9vw]">
        <div className="grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* LEFT CONTENT */}
          <div className="flex min-w-0 flex-col items-start gap-6">
            <div>
              <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-gold uppercase">
                Our Commitment
              </p>

              <h2 className="max-w-xl text-3xl leading-tight font-bold text-foreground md:text-5xl">
                Built On Trust, Not Just Listings
              </h2>
            </div>

            <p className="max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              PlotVisitor verifies every dealer and every listing before it
              reaches you. We work with registered property dealers and
              independent owners alike, so you always know who you&apos;re
              dealing with.
            </p>

            <div className="flex w-full flex-wrap items-center gap-2">
              {badges.map((badge) => {
                const Icon = badge.icon

                return (
                  <div
                    key={badge.text}
                    className="flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-2"
                  >
                    <Icon className="size-4 shrink-0 text-gold" />

                    <span className="text-xs font-medium text-foreground">
                      {badge.text}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="relative mx-auto flex w-full max-w-[620px] items-center justify-center">
            <Image
              src="/trust-visual.png"
              alt="PlotVisitor verified property platform"
              width={1400}
              height={900}
              className="h-auto w-full object-contain"
              sizes="(max-width: 1024px) 90vw, 42vw"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default PartnerTrust
