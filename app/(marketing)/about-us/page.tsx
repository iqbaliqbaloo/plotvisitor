"use client"

import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { motion } from "motion/react"

import Container from "@/components/shared/Container"

const ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.plot.visitor"

const IOS_URL =
  "https://apps.apple.com/pk/app/plot-visitor/id6772947934"

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Listings",
    text: "Cleaner, more reliable property discovery.",
  },
  {
    icon: MessageCircle,
    title: "Direct Connections",
    text: "Connect with owners and registered dealers.",
  },
  {
    icon: MapPin,
    title: "Location First",
    text: "Find properties where you actually want them.",
  },
  {
    icon: Sparkles,
    title: "Smarter Search",
    text: "Technology that simplifies property discovery.",
  },
]

export default function AboutUsPage() {
  const handleDownloadApp = () => {
    const userAgent =
      navigator.userAgent || navigator.vendor || ""

    const isAndroid = /android/i.test(userAgent)

    const isIOS =
      /iPad|iPhone|iPod/i.test(userAgent)

    const isIPadDesktopMode =
      navigator.platform === "MacIntel" &&
      navigator.maxTouchPoints > 1

    if (isIOS || isIPadDesktopMode) {
      window.location.href = IOS_URL
      return
    }

    if (isAndroid) {
      window.location.href = ANDROID_URL
      return
    }

    window.location.href = ANDROID_URL
  }

  return (
    <main className="overflow-hidden bg-[#f4f6f8] py-4 sm:py-6">
      <Container>
        {/* HERO */}
        <section className="relative overflow-hidden rounded-[28px] bg-slate-950 px-6 py-12 text-white sm:px-10 sm:py-16 lg:px-14 lg:py-20">
          <div className="pointer-events-none absolute -left-20 top-0 size-[260px] rounded-full bg-gold/10 blur-[100px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 size-[300px] rounded-full bg-gold/5 blur-[110px]" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white/80 backdrop-blur-md"
              >
                <BadgeCheck className="size-4 text-gold" />
                About PlotVisitor
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="max-w-2xl text-4xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[58px]"
              >
                A smarter way to
                <span className="block text-gold">
                  discover property.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base"
              >
                PlotVisitor connects buyers, sellers and registered dealers
                across Pakistan through a simpler, more transparent property
                marketplace.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-7 flex flex-wrap gap-3"
              >
                <button
                  type="button"
                  onClick={handleDownloadApp}
                  className="inline-flex h-12 items-center justify-center rounded-xl bg-gold px-6 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  Download App
                </button>

                <Link
                  href="/contact-us"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-md transition hover:border-gold/50 hover:bg-white/10"
                >
                  Contact Us
                  <ArrowRight className="size-4" />
                </Link>
              </motion.div>
            </div>

            {/* RIGHT VISUAL CARD */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <div className="rounded-[24px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-5">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-gold/10">
                    <Building2 className="size-6 text-gold" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/40">
                      Our Focus
                    </p>
                    <p className="mt-1 font-bold text-white">
                      Better property decisions
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {[
                    "Trusted discovery",
                    "Direct communication",
                    "Better locations",
                    "Smarter experience",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/10 bg-black/10 p-4"
                    >
                      <span className="mb-2 block size-1.5 rounded-full bg-gold" />
                      <p className="text-sm font-medium text-white/75">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
              Why PlotVisitor
            </span>

            <h2 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-slate-950 sm:text-4xl">
              Property discovery without the noise.
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              The essentials you need to search, connect and move forward
              with more confidence.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.07 }}
                  whileHover={{ y: -5 }}
                  className="rounded-[22px] border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-gold/10">
                    <Icon className="size-5 text-gold" />
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-950">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {feature.text}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="pb-10 sm:pb-14">
          <div className="flex flex-col gap-6 rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                Ready to explore?
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-950">
                Find your next property with PlotVisitor.
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Search verified opportunities across Pakistan.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/portal/properties"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Explore Properties
                <ArrowRight className="size-4" />
              </Link>

              <button
                type="button"
                onClick={handleDownloadApp}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:border-gold"
              >
                Download App
              </button>
            </div>
          </div>
        </section>
      </Container>
    </main>
  )
}