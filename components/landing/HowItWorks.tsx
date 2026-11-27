"use client"

import React from "react"

import {
  CalendarCheck,
  Home,
  MessageCircle,
} from "lucide-react"

import {
  buttonVariants,
} from "../ui/button"

import { cn } from "@/lib/utils"

import SectionHeader from "../shared/SectionHeader"

const steps = [
  {
    number: 1,
    icon: Home,
    heading:
      "Post or Browse a Listing",
    body:
      "List your plot or property in minutes, or search thousands of verified listings near you.",
  },
  {
    number: 2,
    icon: MessageCircle,
    heading:
      "Connect With a Verified Dealer",
    body:
      "Chat directly with the property owner or a registered dealer. Ask questions, negotiate, and get real answers.",
  },
  {
    number: 3,
    icon: CalendarCheck,
    heading:
      "Schedule a Visit & Close the Deal",
    body:
      "Book a site visit at a time that works for you and take the next step with confidence.",
  },
]

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="w-full scroll-mt-20 bg-gradient-to-b from-[#F4F7FB] via-[#FAF8F1] to-[#FFF9E8] py-16 md:py-10"
    >
      <div className="mx-auto w-full px-5 sm:px-8 md:px-[7vw] lg:px-[9vw]">
        <div className="flex w-full flex-col items-center gap-9">
          <SectionHeader
            title="How Plot Visitor Works"
            subtitle="Simple from start to finish"
          />

          <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map(
              (
                step
              ) => {
                const Icon =
                  step.icon

                return (
                  <div
                    key={
                      step.number
                    }
                    className="group flex min-h-[235px] w-full cursor-default flex-col items-center justify-center gap-4 rounded-xl border border-border border-l-4 border-l-transparent bg-card p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-l-gold hover:shadow-lg md:min-h-[255px]"
                  >
                    <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-border bg-gold/10 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-6 text-primary" />
                    </div>

                    <div className="flex flex-col items-center justify-center gap-2.5">
                      <h3 className="text-lg leading-snug font-bold text-foreground">
                        {
                          step.heading
                        }
                      </h3>

                      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                        {
                          step.body
                        }
                      </p>
                    </div>
                  </div>
                )
              }
            )}
          </div>

          <a
            href="#download"
            className={cn(
              buttonVariants({
                variant:
                  "outline",
              }),
              "w-fit"
            )}
          >
            Download the App
          </a>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
