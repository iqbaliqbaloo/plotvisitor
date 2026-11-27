"use client";
// PLOT_VISITOR_LISTING_CARDS_V2

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Mic,
  ShieldCheck,
  Sparkles,
  WandSparkles,
} from "lucide-react";

import AddPropertyClient from "./AddPropertyClient";

type Method = "choose" | "manual" | "chat" | "voice";

const methods = [
  {
    id: "manual" as const,
    title: "Manual Listing",
    description:
      "Best for users who want full control and prefer to fill the form step by step.",
    button: "Get Started",
    icon: ClipboardList,
    color: "navy",
  },
  {
    id: "chat" as const,
    title: "AI Chat-Based Listing",
    description:
      "Answer simple questions in chat and let AI help prepare your property listing.",
    button: "Start with AI Chat",
    icon: MessageCircle,
    color: "navy",
    badge: "Coming Soon",
  },
  {
    id: "voice" as const,
    title: "AI Voice-Based Listing",
    description:
      "Describe your property naturally and let AI help turn your voice into listing details.",
    button: "Start with AI Voice",
    icon: Mic,
    color: "gold",
    badge: "Coming Soon",
  },
];

export default function ListingMethodExperience() {
  const [method, setMethod] = useState<Method>("choose");
  const [selectedCard, setSelectedCard] =
    useState<"manual" | "chat" | "voice">("manual");

  useEffect(() => {
    let hasDraft = false

    try {
      const raw = localStorage.getItem("plotvisitor-add-property-preview-v1")
      if (raw) {
        const draft = JSON.parse(raw)
        const v = draft?.values

        hasDraft = Boolean(
          (typeof v?.title === "string" && v.title.trim()) ||
          (typeof v?.description === "string" && v.description.trim()) ||
          (typeof v?.location === "string" && v.location.trim()) ||
          (typeof v?.price === "number" && v.price > 0) ||
          (typeof v?.size === "number" && v.size > 0) ||
          (typeof v?.propertySubtype === "string" && v.propertySubtype !== "House") ||
          (typeof v?.city === "string" && v.city !== "Lahore") ||
          (typeof draft?.step === "number" && draft.step > 0)
        )
      }
    } catch {
      hasDraft = true
    }

    if (!hasDraft) return

    const timer = window.setTimeout(() => setMethod("manual"), 0)
    return () => window.clearTimeout(timer)
  }, [])
  if (method === "manual") {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setMethod("choose")}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102B4D] hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Listing Methods
        </button>

        <AddPropertyClient />
      </div>
    );
  }

  if (method === "chat" || method === "voice") {
    const isChat = method === "chat";
    const Icon = isChat ? MessageCircle : Mic;

    return (
      <main className="mx-auto w-full max-w-4xl py-5 sm:py-12">
        <button
          type="button"
          onClick={() => setMethod("choose")}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#102B4D]"
        >
          <ArrowLeft size={17} />
          Back to Listing Methods
        </button>

        <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white p-7 text-center shadow-sm sm:p-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#B58A2A]/10 blur-3xl" />

          <span className="relative inline-flex items-center gap-2 rounded-full bg-[#FFF5DE] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#906813]">
            <Sparkles size={14} />
            Future Implementation
          </span>

          <div className="relative mx-auto mt-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-[#F8F1E4] text-[#102B4D]">
            <Icon size={43} />
          </div>

          <h1 className="relative mt-8 text-3xl font-bold text-[#102B4D] sm:text-4xl">
            {isChat
              ? "AI Chat-Based Listing"
              : "AI Voice-Based Listing"}
          </h1>

          <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-gray-600">
            {isChat
              ? "Soon, you will be able to create a property listing through a simple AI conversation."
              : "Soon, you will be able to describe your property by voice and let AI organize the details into a listing."}
          </p>

          <div className="relative mx-auto mt-8 max-w-lg rounded-2xl border border-[#E8DCC0] bg-[#FFFCF5] p-5 text-left">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 shrink-0 text-[#B58A2A]"
                size={22}
              />
              <div>
                <h2 className="font-semibold text-[#102B4D]">
                  Feature under development
                </h2>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  This feature is not available yet. You can
                  create a property listing using the existing
                  manual process.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMethod("manual")}
            className="relative mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#102B4D] px-7 py-3.5 font-semibold text-white hover:bg-[#183D68]"
          >
            Continue with Manual Listing
            <ArrowRight size={18} />
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 pb-8">
      <div className="relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white px-6 py-7 shadow-[0_2px_12px_rgba(16,43,77,0.03)] sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#B58A2A]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-[#102B4D]/5 blur-3xl" />

        <div className="relative">
          <div className="text-sm text-gray-500">
            Home / Property Management /
            <span className="font-semibold text-[#B58A2A]">
              {" "}Add Property
            </span>
          </div>

          <div className="mt-4 max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FFF7E9] px-3 py-2 text-xs font-bold tracking-wide text-[#9C7428]">
              <WandSparkles size={15} />
              SMART PROPERTY LISTING
            </span>

            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#102B4D] sm:text-3xl lg:text-4xl">
              Choose how you want to create your property listing
            </h1>

            <div className="mt-3 h-1 w-16 rounded-full bg-[#B58A2A]" />

            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-600">
              Post your property manually or let AI guide you
              through a smarter, faster listing experience.
              Choose the method that works best for you.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {methods.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedCard === item.id;
          const gold = item.id === "voice";

          return (
            <article
              key={item.id}
              role="group"
              aria-label={`${item.title}${isSelected ? " - Selected" : ""}`}
              tabIndex={0}
              onClick={() => setSelectedCard(item.id)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedCard(item.id);
                }
              }}
              className={`group relative flex min-h-[310px] flex-col overflow-hidden rounded-2xl border p-6 shadow-[0_2px_12px_rgba(16,43,77,0.04)] transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#C9D3DF] hover:shadow-[0_14px_32px_rgba(16,43,77,0.10)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B58A2A] sm:p-7 ${
                isSelected
                  ? "border-[#B58A2A] bg-[#FFFCF7] ring-1 ring-[#B58A2A]/25"
                  : "border-[#E2E8F0] bg-white"
              }`}
            >
              {item.badge && (
                <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${
                  gold
                    ? "bg-[#FFF2D4] text-[#86601C]"
                    : "bg-[#EAF0F7] text-[#102B4D]"
                }`}>
                  {item.badge}
                </span>
              )}

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF3E5] text-[#102B4D]">
                <Icon size={26} strokeWidth={1.7} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#102B4D]">
                {item.title}
              </h2>

              <div className="mt-2 h-1 w-12 rounded-full bg-[#B58A2A]" />

              <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">
                {item.description}
              </p>

              <button
                type="button"
                onClick={() => setMethod(item.id)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold transition-colors ${
                  gold
                    ? "bg-[#B58A2A] text-white hover:bg-[#9A7425]"
                    : item.id === "chat"
                      ? "bg-[#102B4D] text-white hover:bg-[#183D68]"
                      : "border border-[#102B4D] text-[#102B4D] hover:bg-[#F4F7FB]"
                }`}
              >
                {item.button}
                <ArrowRight size={18} />
              </button>
            </article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 text-center text-sm text-gray-500">
        <CheckCircle2 size={17} className="text-[#B58A2A]" />
        You can return to listing methods before submitting.
      </div>
    </main>
  );
}


