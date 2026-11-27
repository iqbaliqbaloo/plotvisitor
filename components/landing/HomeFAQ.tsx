"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import {
  ChevronDown,
  HelpCircle,
  MessageCircleQuestion,
  Sparkles,
} from "lucide-react"

const faqs = [
  {
    question: "Do I need to pay to list my property?",
    answer:
      "Basic listings are free. Featured placement and premium visibility are available through our subscription plans.",
  },
  {
    question: "How do I know a listing is genuine?",
    answer:
      "Every property goes through a review step before publishing, and dealers are verified against their registration details.",
  },
  {
    question: "Can I contact the seller directly?",
    answer:
      "Yes. Once you find a property you're interested in, you can chat directly with the owner or dealer inside the app.",
  },
  {
    question: "How do I schedule a site visit?",
    answer:
      'Open any listing and tap "Request a Visit." The owner or dealer will confirm a time that works for both of you.',
  },
]

const HomeFAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section
      id="faq"
      className="relative scroll-mt-20 overflow-hidden bg-[#f8fafc] py-11 sm:py-14 md:py-16"
    >
      <div className="relative mx-auto w-full max-w-[1200px] px-4 min-[390px]:px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid gap-7 lg:grid-cols-[0.75fr_1.25fr] lg:items-start lg:gap-8"
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/20 bg-gold/5 px-3 py-1.5">
              <Sparkles className="size-3.5 text-gold" />

              <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-gold sm:text-[10px]">
                Help Center
              </span>
            </div>

            <h2 className="mt-4 text-[28px] font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
              Questions?
              <br />
              We&apos;ve got answers.
            </h2>

            <p className="mt-3 max-w-md text-[13px] leading-6 text-slate-500 sm:mt-4 sm:text-sm">
              Find quick answers about listings, verification,
              contacting sellers and property visits.
            </p>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-7 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 sm:size-10">
                  <MessageCircleQuestion className="size-4 sm:size-5" />
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    Still need help?
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                    Explore PlotVisitor and connect with the right
                    property support when you need it.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index

              return (
                <motion.div
                  key={faq.question}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-gold/40 shadow-lg"
                      : "border-slate-200 shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenIndex(isOpen ? null : index)
                    }
                    className="flex w-full min-w-0 items-center justify-between gap-2 p-4 text-left sm:gap-4 sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors sm:size-9 sm:rounded-xl ${
                          isOpen
                            ? "bg-gold text-slate-950"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <HelpCircle className="size-4" />
                      </span>

                      <span className="min-w-0 break-words text-[13px] font-bold leading-5 text-slate-900 sm:text-sm md:text-base">
                        {faq.question}
                      </span>
                    </div>

                    <motion.span
                      animate={{
                        rotate: isOpen ? 180 : 0,
                      }}
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-9 ${
                        isOpen
                          ? "bg-[#123923] text-white"
                          : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      <ChevronDown className="size-4" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-4 pb-4 pl-[52px] sm:px-5 sm:pb-5 sm:pl-[68px]">
                          <p className="text-[12px] leading-6 text-slate-500 sm:text-sm">
                            {faq.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default HomeFAQ