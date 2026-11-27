"use client"

import {
  ShieldCheck,
  Tag,
  MapPin,
  MessageCircle,
  Sparkles,
  CalendarCheck,
} from "lucide-react"

import SectionHeader from "../shared/SectionHeader"

const features = [
  {
    icon: ShieldCheck,
    heading: "Verified Listings Only",
    body: "Every property is reviewed before it goes live, so you never waste time on fake or duplicate listings.",
  },
  {
    icon: Tag,
    heading: "Transparent Pricing",
    body: "See the asking price upfront. No hidden dealer commissions buried in the deal.",
  },
  {
    icon: MapPin,
    heading: "Explore by Location",
    body: "Browse an interactive map to find plots and properties exactly where you want to live or invest.",
  },
  {
    icon: MessageCircle,
    heading: "Chat With Sellers & Dealers",
    body: "Message property owners and registered dealers directly inside the app, no phone tag required.",
  },
  {
    icon: Sparkles,
    heading: "AI Property Assistant",
    body: "Ask our AI assistant about any listing, area, or price trend and get an instant answer.",
  },
  {
    icon: CalendarCheck,
    heading: "Easy Visit Requests",
    body: "Request a site visit in one tap and get confirmation directly from the seller or dealer.",
  },
]

const FeaturesGrid = () => {
  return (
    <section
      id="features"
      className="w-full scroll-mt-20 bg-gradient-to-b from-[#FFF9E8] via-[#FAFAF8] to-[#F5F7FA] py-16 md:py-10"
    >
      <div className="mx-auto w-full px-5 sm:px-8 md:px-[7vw] lg:px-[9vw]">
        <div className="flex w-full flex-col items-center gap-10">
          <SectionHeader
            title="Everything You Need To Find A Property"
            subtitle="Why buyers and sellers choose PlotVisitor"
          />

          <div className="grid w-full grid-cols-1 auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon

              return (
                <div
                  key={feature.heading}
                  className="group flex min-h-[245px] h-full w-full cursor-default flex-col rounded-xl border border-border border-l-4 border-l-transparent bg-card p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-l-gold hover:shadow-lg"
                >
                  <div className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="size-5 text-primary" />
                  </div>

                  <h3 className="mb-3 text-base font-bold text-foreground">
                    {feature.heading}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.body}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default FeaturesGrid
