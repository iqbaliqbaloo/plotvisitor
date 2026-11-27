"use client"

import {
  CheckCircle2,
  ChevronDown,
  MapPin,
  Mic,
  Search,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "motion/react"
import { watchHomepageApprovedProperties } from "@/lib/firebase/properties"

const cities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
]

const popularSearches = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
]

/* PV_MOBILE_SPEED_B1 */
function useViewportMatch(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)

    update()

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update)
      return () => media.removeEventListener("change", update)
    }

    media.addListener(update)
    return () => media.removeListener(update)
  }, [query])

  return matches
}
const Hero = ({
  initialLocations,
}: {
  initialLocations?: { city: string; location: string }[]
} = {}) => {
  const router = useRouter()
  const isDesktopViewport = useViewportMatch("(min-width: 768px)")

  const [city, setCity] = useState("")
  const [mode, setMode] = useState<"buy" | "rent" | "commercial" | "short-stay">("buy")
  const [query, setQuery] = useState("")

  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [cityOpen, setCityOpen] = useState(false)
  const [cityFilter, setCityFilter] = useState("")
  const [activeSuggestion, setActiveSuggestion] = useState(-1)

  // PV_HERO_APPROVED_V9: one scroll/outside-click controller
  useEffect(() => {
    if (!suggestionsOpen && !cityOpen) return
    const inList = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('[data-pv-dropdown-list="true"]'))
    const close = () => {
      setSuggestionsOpen(false)
      setCityOpen(false)
    }
    const onScroll = (event: Event) => { if (!inList(event.target)) close() }
    const onWheel = (event: WheelEvent) => { if (!inList(event.target)) close() }
    const onTouch = (event: TouchEvent) => { if (!inList(event.target)) close() }
    const onPointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Element) || !target.closest('[data-pv-city-container="true"], [data-pv-location-container="true"]')) close()
    }
    const onEscape = (event: KeyboardEvent) => { if (event.key === "Escape") close() }
    window.addEventListener("scroll", onScroll, true)
    document.addEventListener("wheel", onWheel, { capture: true, passive: true })
    document.addEventListener("touchmove", onTouch, { capture: true, passive: true })
    document.addEventListener("pointerdown", onPointer)
    document.addEventListener("keydown", onEscape)
    return () => {
      window.removeEventListener("scroll", onScroll, true)
      document.removeEventListener("wheel", onWheel, true)
      document.removeEventListener("touchmove", onTouch, true)
      document.removeEventListener("pointerdown", onPointer)
      document.removeEventListener("keydown", onEscape)
    }
  }, [suggestionsOpen, cityOpen])
  const [voiceMessage, setVoiceMessage] = useState("")
  const [listening, setListening] = useState(false)
  const [locationRecords, setLocationRecords] = useState<
    { city: string; location: string }[]
  >(initialLocations ?? [])

  useEffect(() => {
    if (!isDesktopViewport) return
    if (initialLocations !== undefined) return
    return watchHomepageApprovedProperties(
      (items) => {
        setLocationRecords(
          items
            .filter((item) => Boolean(item.location))
            .map((item) => ({
              city: item.city || "",
              location: item.location || "",
            }))
        )
      },
      () => {
        // Keep local suggestions if Firebase is unavailable.
      }
    )
  }, [initialLocations, isDesktopViewport])

  const availableCities = useMemo(() => {
    const unique = new Map<string, string>()

    for (const value of [...cities, ...locationRecords.map(item => item.city)]) {
      const name = value.trim()
      if (!name) continue
      const key = name.toLowerCase()
      if (!unique.has(key)) unique.set(key, name)
    }

    return [...unique.values()]
  }, [locationRecords])

  const suggestions = useMemo(() => {
    const defaults = [
      { city: "Lahore", location: "DHA Lahore" },
      { city: "Lahore", location: "Bahria Town Lahore" },
      { city: "Lahore", location: "Gulberg Lahore" },
      { city: "Islamabad", location: "Gulberg Islamabad" },
      { city: "Islamabad", location: "Blue World City" },
      { city: "Faisalabad", location: "Wapda City" },
      { city: "Faisalabad", location: "Citi Housing" },
      { city: "Faisalabad", location: "Canal Road" },
    ]

    const text = query.trim().toLowerCase()

    const values = [...locationRecords, ...defaults]
      .filter(
        (item) =>
          !city ||
          item.city.trim().toLowerCase() === city.toLowerCase()
      )
      .map((item) => item.location.trim())
      .filter(
        (value) =>
          value &&
          (!text || value.toLowerCase().includes(text))
      )

    return [
      ...new Map(
        values.map((value) => [value.toLowerCase(), value])
      ).values(),
    ].slice(0, 7)
  }, [city, query, locationRecords])

  const search = () => {
    if (mode === "short-stay") {
      // PV_HERO_SHORT_STAY_SEARCH_V1
      setVoiceMessage("")
      setSuggestionsOpen(false)
      setCityOpen(false)

      const stayParams = new URLSearchParams()
      if (city.trim()) stayParams.set("city", city.trim())
      if (query.trim()) stayParams.set("area", query.trim())

      const stayQuery = stayParams.toString()
      router.push(stayQuery ? `/stays?${stayQuery}` : "/stays")
      return
    }

    setVoiceMessage("")

    const params = new URLSearchParams()

    params.set("mode", mode)

    if (city) params.set("city", city)
    if (query.trim()) params.set("q", query.trim())

    router.push(
      `/portal/properties/search?${params.toString()}`
    )
  }

  const selectPopular = (value: string) => {
    setCity(value)
    setQuery("")
    setSuggestionsOpen(false)
  }
const startVoiceInput = () => { if (listening) return;
    setVoiceMessage("")

    type SpeechResult = {
      results: ArrayLike<ArrayLike<{ transcript: string }>>
    }

    type Recognition = {
      lang: string
      interimResults: boolean
      onresult: ((event: SpeechResult) => void) | null
      onerror: (() => void) | null
      onend: (() => void) | null
      start: () => void
    }

    type RecognitionConstructor = new () => Recognition

    const speechWindow = window as Window & {
      SpeechRecognition?: RecognitionConstructor
      webkitSpeechRecognition?: RecognitionConstructor
    }

    const RecognitionApi =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition

    if (!RecognitionApi) {
      setVoiceMessage(
        "Voice input is not supported in this browser."
      )
      return
    }

    const recognition = new RecognitionApi()
    recognition.lang = "en-PK"
    recognition.interimResults = false

    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript?.trim()

      if (spoken) {
        setQuery(spoken)
        setSuggestionsOpen(true)
      }
    }

    recognition.onerror = () => {
      setVoiceMessage(
        "Microphone unavailable or permission denied."
      )
    }

    recognition.onend = () => setListening(false)

    try {
      setListening(true)
      recognition.start()
    } catch {
      setListening(false)
      setVoiceMessage("Unable to start voice input.")
    }
  }
  return (
    <div className="bg-[#f4f6f8] px-2 pb-3 pt-2 sm:px-3 sm:pb-4 sm:pt-4 lg:px-4">
                {/* PV_HERO_SIZING_STANDARD_V1: consistent heading and tab dimensions */}
        <style>{`
          .pv-hero-clean-v8 .grid.flex-1.items-center > div {
            width: 100%; max-width: 1200px; margin-inline: auto; text-align: center;
          }
          .pv-hero-clean-v8 h1 {
            width: 100%; max-width: 1180px; margin-inline: auto;
            font-size: clamp(2rem,4.2vw,4rem) !important;
            line-height: 1.1 !important; text-align: center; font-weight: 800;
          }
          .pv-hero-clean-v8 h1 > span:last-child { position: relative; width: fit-content; margin-inline: auto; }
          .pv-hero-clean-v8 h1 > span:last-child::after {
            content: ""; position: absolute; bottom: -9px; left: 27%; width: 46%;
            height: 8px; border-top: 3px solid #D5A52A; border-radius: 50%; pointer-events: none;
          }
          .pv-hero-clean-v8 h1 + p {
            max-width: 940px; margin: 20px auto 0; text-align: center;
            color: rgba(255,255,255,.92); font-size: clamp(.875rem,1.2vw,1.125rem); line-height: 1.65;
          }
          .pv-hero-clean-v8 .pv-hero-search-clean,
          .pv-hero-clean-v8 [data-plotvisitor-search-v2] {
            position: relative; left: auto; transform: none; translate: none;
            width: 100%; max-width: 950px; margin-inline: auto; text-align: left;
          }
          .pv-hero-clean-v8 .pv-hero-tabs { gap: 6px; margin-bottom: -1px; position: relative; z-index: 2; }
          .pv-hero-clean-v8 .pv-hero-tabs button[aria-pressed] {
            box-sizing: border-box; height: 60px; min-height: 60px; margin: 0;
            transform: none !important; scale: 1 !important;
            transition: background-color 180ms ease, color 180ms ease;
          }
          .pv-hero-clean-v8 .pv-hero-tabs button[aria-pressed="true"] {
            background: white; color: #0B1F3A;
          }
          .pv-hero-clean-v8 .pv-hero-white-form {
            position: relative; background: white !important; background-image: none !important;
            border: 0 !important; animation: none !important; border-radius: 0 20px 20px 20px;
          }
          /* PV_HERO_DROPDOWN_LAYER_FIX_V1 */

/* Search and dropdown must sit above Popular Cities */
.pv-hero-clean-v8 #pv-hero-search-sequence {
  position: relative;
  z-index: 50;
}

.pv-hero-clean-v8 [data-plotvisitor-search-v2] {
  position: relative;
  z-index: 50;
}

/* Keep Popular Cities below the dropdown */
.pv-hero-clean-v8 #pv-hero-cities-sequence {
  position: relative;
  z-index: 0 !important;
}

/* Both City and Location menus stay opaque */
.pv-hero-clean-v8 .pv-hero-dropdown {
  z-index: 1000 !important;
  background-color: #FFFFFF !important;
  opacity: 1;
  isolation: isolate;
}

/* Preserve blue dropdown highlight */
.pv-hero-clean-v8 .pv-hero-dropdown-option:hover,
.pv-hero-clean-v8 .pv-hero-dropdown-option:focus-visible,
.pv-hero-clean-v8 .pv-hero-dropdown-option[aria-selected="true"] {
  background-color: #102B4D !important;
  color: #FFFFFF !important;
}
.pv-hero-clean-v8 .pv-hero-dropdown {
            position: absolute; top: calc(100% + 4px); left: 0; right: 0;
            z-index: 100; max-height: min(280px,45dvh); overflow-y: auto;
            overscroll-behavior: contain; background: white; color: #0B1F3A;
            border: 1px solid #E2E8F0; border-radius: 12px;
            box-shadow: 0 18px 40px rgba(11,31,58,.19); padding: 5px;
            transform: none; animation: none;
          }
          .pv-hero-clean-v8 .pv-hero-dropdown-option {
            color: #0B1F3A; background: white; border-radius: 10px;
          }
          .pv-hero-clean-v8 .pv-hero-dropdown-option:hover,
          .pv-hero-clean-v8 .pv-hero-dropdown-option:focus-visible,
          .pv-hero-clean-v8 .pv-hero-dropdown-option[aria-selected="true"] {
            color: white !important; background: #102B4D !important; outline: none;
          }
          .pv-hero-clean-v8 .pv-hero-dropdown-option:hover svg,
          .pv-hero-clean-v8 .pv-hero-dropdown-option:focus-visible svg,
          .pv-hero-clean-v8 .pv-hero-dropdown-option[aria-selected="true"] svg { color: white !important; }
          .pv-hero-clean-v8 .pv-hero-city-btn:focus-visible { outline: 2px solid #102B4D; outline-offset: 1px; }
          @media (max-width: 639px) {
            .pv-hero-clean-v8 h1 { font-size: clamp(2rem,8vw,2.65rem) !important; }
            .pv-hero-clean-v8 .pv-hero-white-form { grid-template-columns: minmax(0,1fr); border-radius: 0 16px 16px 16px; }
            .pv-hero-clean-v8 .pv-hero-tabs button[aria-pressed] { height: 46px; min-height: 46px; padding: 9px 12px; font-size: 12px; }
            .pv-hero-clean-v8 .pv-hero-white-form > [data-pv-city-container] > button,
            .pv-hero-clean-v8 .pv-hero-white-form [data-pv-location-container] > label,
            .pv-hero-clean-v8 .pv-hero-white-form > button { height: 56px; }
          }
        `}</style>
                {/* PV_HERO_VOICE_LIGHT_V1 styles */}
        <style>{`
          /* Make room for microphone within Location field */
          [data-pv-voice-field="true"] > label {
            padding-right: 55px;
          }

          .pv-hero-mic-button {
            position: absolute;
            top: 50%;
            right: 12px;
            z-index: 5;
            display: flex;
            width: 34px;
            height: 34px;
            align-items: center;
            justify-content: center;
            transform: translateY(-50%);
            border: 1px solid transparent;
            border-radius: 9px;
            background: #F1F5F9;
            color: #0B1F3A;
            cursor: pointer;
            transition:
              background-color 180ms ease,
              color 180ms ease,
              border-color 180ms ease;
          }

          .pv-hero-mic-button:hover:not(:disabled) {
            background: #FFF3D3;
            border-color: #E7C76E;
            color: #0B1F3A;
          }

          .pv-hero-mic-button:focus-visible {
            outline: 2px solid #D5A52A;
            outline-offset: 2px;
          }

          .pv-hero-mic-button[aria-pressed="true"] {
            color: #FFFFFF;
            background: #0B1F3A;
            cursor: progress;
          }

          /* Subtle reflection: no gold outer border */
          .pv-hero-clean-v8 [role="search"] {
            position: relative;
          }

          .pv-hero-clean-v8 [role="search"]::before {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 4;
            border-radius: inherit;
            pointer-events: none;
            background: linear-gradient(
              105deg,
              transparent 35%,
              rgba(213,165,42,0.02) 43%,
              rgba(213,165,42,0.11) 50%,
              rgba(255,255,255,0.25) 54%,
              transparent 63%
            );
            background-size: 240% 100%;
            background-position: 100% 0;
            animation: pvHeroSoftReflection 9s linear infinite;
          }

          @keyframes pvHeroSoftReflection {
            0%, 18% {
              background-position: 100% 0;
              opacity: 0;
            }

            24% {
              opacity: 1;
            }

            57% {
              background-position: -100% 0;
              opacity: 1;
            }

            64%, 100% {
              background-position: -100% 0;
              opacity: 0;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .pv-hero-clean-v8 [role="search"]::before {
              animation: none;
              opacity: 0;
            }
          }
        `}</style>
<style>{`
          /* PV_HERO_MOBILE_COMPACT_V1 - Only phones, no desktop changes. */
          @media (max-width: 639px) {
            .pv-hero-clean-v8 { min-height: 0 !important; }
            .pv-hero-clean-v8 .pv-hero-mobile-inner {
              min-height: 0 !important;
              padding-top: 74px !important;
              padding-bottom: 15px !important;
              padding-left: 12px !important;
              padding-right: 12px !important;
            }
            .pv-hero-clean-v8 .pv-hero-mobile-badge,
            .pv-hero-clean-v8 .pv-hero-title-enter,
            .pv-hero-clean-v8 .pv-hero-description-enter { display: none !important; }
            .pv-hero-clean-v8 [data-plotvisitor-search-v2] { margin-top: 0 !important; }
            .pv-hero-clean-v8 .pv-hero-tabs { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 2px; }
            .pv-hero-clean-v8 .pv-hero-tabs button[aria-pressed] {
              min-width: 0; min-height: 40px !important; height: 40px !important;
              padding: 4px 2px !important; font-size: 10px !important;
              white-space: nowrap;
            }
            .pv-hero-clean-v8 .pv-hero-white-form {
              display: grid !important;
              grid-template-columns: minmax(0,1fr) 115px !important;
              gap: 6px !important; padding: 8px !important;
              border-radius: 0 0 13px 13px !important;
              min-height: 0 !important;
            }
            .pv-hero-clean-v8 [data-pv-city-container] { order: 2; }
            .pv-hero-clean-v8 [data-pv-location-container] { order: 1; }
            .pv-hero-clean-v8 .pv-hero-white-form > button {
              order: 3; grid-column: 1 / -1; height: 40px !important;
              min-height: 40px !important; border-radius: 9px; font-size: 13px;
            }
            .pv-hero-clean-v8 [data-pv-city-container] > button,
            .pv-hero-clean-v8 [data-pv-location-container] > label {
              height: 54px !important; min-height: 54px !important;
              border-radius: 9px; padding: 7px 9px;
            }
            .pv-hero-clean-v8 [data-pv-city-container] > button > span:first-child { font-size: 9px; }
            .pv-hero-clean-v8 [data-pv-city-container] > button > span:last-child { gap: 3px; font-size: 11px; }
            .pv-hero-clean-v8 [data-pv-location-container] > label > svg { display: none; }
            .pv-hero-clean-v8 [data-pv-location-container] input { font-size: 11px; width: 100%; }
            .pv-hero-clean-v8 .pv-hero-mic-button { right: 3px; width: 29px; height: 29px; }
            .pv-hero-clean-v8 #pv-hero-cities-sequence {
              justify-content: flex-start !important; flex-wrap: nowrap !important;
              gap: 6px !important; margin-top: 11px !important;
              overflow-x: auto; padding-bottom: 4px;
              scrollbar-width: none; -webkit-overflow-scrolling: touch;
            }
            .pv-hero-clean-v8 #pv-hero-cities-sequence::-webkit-scrollbar { display: none; }
            .pv-hero-clean-v8 #pv-hero-cities-sequence > span { display: none; }
            .pv-hero-clean-v8 #pv-hero-cities-sequence > button { flex: none; white-space: nowrap; padding: 6px 9px; font-size: 10px; }
            .pv-hero-clean-v8 .pv-hero-dropdown { z-index: 1000 !important; }
          }
        `}</style>

<style>{`
  /* PV_HERO_SEARCH_COMPACT_V1
     Desktop search form only.
     Preserve tabs, dropdowns, voice search and handlers. */

  @media (min-width: 640px) {

    .pv-hero-clean-v8
    [data-plotvisitor-search-v2]
    .pv-hero-white-form {
      display: grid;
      grid-template-columns:
        minmax(0, 200px)
        minmax(0, 1fr)
        150px;

      align-items: center;
      gap: 10px;
      min-height: 82px;
      padding: 10px;
      border-radius: 20px;
      box-sizing: border-box;
    }

    .pv-hero-clean-v8
    .pv-hero-white-form
    > [data-pv-city-container]
    > button {
      height: 60px;
      min-height: 60px;
      padding-left: 13px;
      padding-right: 13px;
      border-radius: 16px;
    }

    .pv-hero-clean-v8
    .pv-hero-white-form
    > [data-pv-location-container]
    > label {
      height: 60px;
      min-height: 60px;
      border-radius: 16px;
      padding-left: 13px;
    }

    .pv-hero-clean-v8
    [data-plotvisitor-search-v2]
    .pv-hero-white-form
    > button {
      height: 48px;
      min-height: 48px;
      width: 100%;
      padding: 0 16px;
      border-radius: 16px;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.2;
      gap: 8px;
      transform: none;
    }

    .pv-hero-clean-v8
    .pv-hero-white-form
    > button:hover {
      transform: none;
    }
  }

  /* Intermediate screens: retain usable input widths. */
  @media (min-width: 640px) and (max-width: 767px) {
    .pv-hero-clean-v8
    [data-plotvisitor-search-v2]
    .pv-hero-white-form {
      grid-template-columns:
        minmax(0, 155px)
        minmax(0, 1fr)
        125px;

      gap: 8px;
      padding: 9px;
    }
  }
`}</style>
<section className="relative z-10 min-h-[560px] lg:min-h-[clamp(580px,calc(100svh-145px),660px)] overflow-visible  bg-slate-950 text-white   pv-hero-clean-v8 rounded-none">
        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <div
  aria-hidden="true"
  className="pv-hero-photo absolute inset-0 h-full w-full bg-cover bg-center"
  style={{
    backgroundImage:
      "linear-gradient(90deg, rgba(5,17,33,0.35) 0%, rgba(5,17,33,0.12) 48%, rgba(5,17,33,0.04) 100%), url('/images/hero-lahore-fast.webp')",
  }}
/>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-slate-950/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-black/15 to-black/5" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/15 to-black/5" />
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.15)]" />

                <div
          data-pv-hero-light="true"
          aria-hidden="true"
          className="pv-hero-diagonal-light pointer-events-none absolute inset-0"
        />
<div className="pointer-events-none absolute inset-x-10 top-0 z-10 hidden h-px bg-gradient-to-r from-transparent via-white/30 to-transparent sm:block" />

        <motion.div
          className="pointer-events-none absolute -left-32 top-24 size-[420px] rounded-full bg-gold/10 blur-[120px]"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 45, 0],
            y: [0, 20, 0],
            opacity: [0.55, 0.9, 0.55],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="pv-hero-mobile-inner relative mx-auto flex min-h-[560px] lg:min-h-[clamp(580px,calc(100svh-145px),660px)] w-full max-w-[1500px] flex-col px-4 pb-5 pt-8 min-[390px]:px-5 min-[390px]:pt-10 sm:px-8 sm:pb-4 sm:pt-10 lg:px-14 lg:pt-10 xl:px-16">
          <div className="grid flex-1 items-center">
            <div className="mx-auto w-full min-w-0 max-w-[1200px] text-center">
              <div className="pv-hero-mobile-badge mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-gold/45 bg-black/35 px-3 py-2 text-[10px] font-semibold leading-4 text-white/90 backdrop-blur-md min-[390px]:text-[11px] sm:mb-5 sm:px-3.5 sm:text-xs"
              >
                <CheckCircle2 className="size-3.5 shrink-0 text-gold sm:size-4" />

                <span>
                  Pakistan&apos;s smarter property marketplace
                </span>
              </div>

              <h1 className="mx-auto w-full max-w-[920px] font-bold tracking-[-0.04em] pv-hero-title-enter"
              >
                <span className="block">
                  The Right Property.
                </span>

                <span className="mt-1 block text-gold">
                  Right Place. Right Time.
                </span>
              </h1>

              <p className="mt-4 max-w-[720px] text-[13px] leading-6 text-white/75 min-[390px]:text-sm sm:mt-5 sm:text-base sm:leading-7 md:text-lg pv-hero-description-enter"
              >
                Explore approved plots, houses, apartments and
                commercial properties from the live PlotVisitor
                marketplace.
              </p>

                            <div id="pv-hero-search-sequence" className="pv-hero-search-clean pv-hero-search-enter mx-auto w-full max-w-[950px]" data-layout="PV_CENTERED_SEARCH_V2">
<motion.div
                data-plotvisitor-search-v2
                className="relative z-20 mx-auto mt-5 w-full max-w-[950px] text-left"
              >
                <div className="pv-hero-tabs flex flex-wrap items-end justify-start gap-1.5">
                  {([
                    ["buy", "Buy"],
                    ["rent", "Rent"],
                    ["commercial", "Commercial"],
                    ["short-stay", "Short Stay"],
                  ] as const).map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => setMode(value)}
                      aria-pressed={mode === value}
                      className={`h-[60px] w-[148px] shrink-0 rounded-t-xl border-b-4 px-5 py-3 text-center text-sm font-semibold transition-colors duration-200 sm:px-7 ${
                        mode === value
                          ? "border-[#D5A52A] bg-white text-[#102B4D]"
                          : "border-transparent bg-[#0B1F3A] text-white hover:bg-[#21476B] hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div
                  role="search"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.defaultPrevented && !event.nativeEvent.isComposing && event.target instanceof HTMLInputElement && event.target.hasAttribute("data-pv-location-input")) {
                      event.preventDefault()
                      search()
                    }
                  }}
                  className="pv-hero-white-form grid min-h-[104px] gap-2 border-0 bg-white p-3 shadow-[0_16px_36px_rgba(0,0,0,0.20)] sm:grid-cols-[210px_minmax(0,1fr)_145px]"
                >
                                    <div data-pv-city-container="true" className="relative min-w-0">
                    <button
                      type="button"
                      aria-label="Select city"
                      aria-expanded={cityOpen}
                      aria-haspopup="listbox"
                      onClick={() => { setCityOpen((value) => !value); setCityFilter(""); setSuggestionsOpen(false) }}
                      className="pv-hero-city-btn relative flex h-[76px] w-full min-w-0 flex-col justify-center rounded-xl border border-slate-200 bg-white px-3 text-left text-[#102B4D]"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">City</span>
                      <span className="mt-1 flex items-center gap-2 text-sm font-semibold">
                        <MapPin className="size-4 shrink-0 text-[#B58A2A]" />
                        <span className="min-w-0 truncate">{city || "All Cities"}</span>
                        <ChevronDown className="ml-auto size-4 shrink-0 text-slate-400" />
                      </span>
                    </button>
                    {cityOpen && (
                      <div data-pv-dropdown-list="true" role="listbox" aria-label="City choices" className="pv-hero-dropdown">
                        <input
                          type="search"
                          aria-label="Search city"
                          autoFocus
                          value={cityFilter}
                          onChange={(event) => setCityFilter(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault()
                              const first = ["", ...availableCities].find((value) =>
                                (value || "All Cities").toLowerCase().includes(cityFilter.toLowerCase()))
                              if (first !== undefined) { if (first !== city) setQuery(""); setCity(first); setActiveSuggestion(-1); setCityOpen(false); setSuggestionsOpen(false) }
                            }
                          }}
                          placeholder="Search city..."
                          className="mb-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-[#0B1F3A] outline-none focus:border-[#102B4D]"
                        />
                        {["", ...availableCities]
                          .filter((value) => (value || "All Cities").toLowerCase().includes(cityFilter.trim().toLowerCase()))
                          .map((value) => (
                            <button
                              key={value || "all"}
                              type="button"
                              role="option"
                              aria-selected={city === value}
                              onClick={() => { if (value !== city) setQuery(""); setCity(value); setActiveSuggestion(-1); setCityOpen(false); setSuggestionsOpen(false) }}
                              className="pv-hero-dropdown-option block w-full px-3 py-2.5 text-left text-sm"
                            >
                              {value || "All Cities"}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>

                  <div data-pv-location-container="true" data-pv-voice-field="true" className="relative min-w-0">
                    <label className="flex h-[76px] items-center gap-2 rounded-xl border border-slate-200 px-3 text-[#102B4D] focus-within:border-[#B8C8DC]">
                      <MapPin className="size-4 shrink-0 text-[#B58A2A]" />

                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Location
                        </span>

                        <input
                          type="search"
                          aria-label="Search area or society"
                          autoComplete="off"
                          value={query}
                          onChange={(event) => {
                            setQuery(event.target.value)
                            setActiveSuggestion(-1)
                            setCityOpen(false)
                            setSuggestionsOpen(true)
                          }}
                          onFocus={() => { setCityOpen(false); setSuggestionsOpen(true) }}
                          onClick={() => { setCityOpen(false); setSuggestionsOpen(true) }}
                          onKeyDown={(event) => {
                            if (event.key === "ArrowDown") {
                              event.preventDefault()
                              setActiveSuggestion((index) => Math.min(index + 1, suggestions.length - 1))
                              setSuggestionsOpen(true)
                            } else if (event.key === "ArrowUp") {
                              event.preventDefault()
                              setActiveSuggestion((index) => Math.max(-1, index - 1))
                            } else if (event.key === "Enter" && suggestionsOpen && activeSuggestion >= 0) {
                              event.preventDefault()
                              const selected = suggestions[activeSuggestion]
                              if (selected) { setQuery(selected); setSuggestionsOpen(false) }
                            }
                          }}
                          data-pv-location-input="true" placeholder="Search by area or location..."
                          className="min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
                        />
                      </span>
                    </label>
                    {/* PV_HERO_VOICE_LIGHT_V1 */}
                    <button
                      type="button"
                      onClick={startVoiceInput}
                      disabled={listening}
                      aria-label={
                        listening
                          ? "Listening for location"
                          : "Search location by voice"
                      }
                      aria-pressed={listening}
                      title={
                        listening
                          ? "Listening..."
                          : "Search by voice"
                      }
                      className="pv-hero-mic-button"
                    >
                      <Mic
                        aria-hidden="true"
                        className="size-[19px]"
                      />
                    </button>

                    

                    {suggestionsOpen && suggestions.length > 0 && (
                      <div
                        data-pv-location-suggestions="true"
                        role="listbox"
                        aria-label="Location suggestions"
                        data-pv-dropdown-list="true" className="pv-hero-dropdown"
                      >
                        {suggestions.map((suggestion, index) => (
                          <button
                            key={suggestion}
                            type="button"
                            role="option"
                            aria-selected={activeSuggestion === index}
                            onClick={() => {
                              setQuery(suggestion)
                              setSuggestionsOpen(false)
                            }}
                            className="pv-hero-dropdown-option flex w-full items-start gap-2 px-3 py-2.5 text-left text-sm leading-5 transition-colors"
                          >
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            <span className="min-w-0 break-words">{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={search}
                    aria-label="Search selected property category"
                    className="flex h-[76px] items-center justify-center gap-2 rounded-[16px] bg-[#D5A52A] px-5 text-sm font-semibold text-[#0B1F3A] shadow-[0_4px_12px_rgba(231,170,25,0.20)] transition-colors duration-200 hover:bg-[#F0C65C] active:bg-[#B58A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
                  >
                    <Search className="size-4" />
                    Search
                  </button>
                </div>

                {voiceMessage && (
                  <p role="status" className="mt-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-[#102B4D]">
                    {voiceMessage}
                  </p>
                )}

                
              </motion.div>
</div>

              <div id="pv-hero-cities-sequence" data-pv-popular-cities="true" className="pv-hero-cities-enter relative mx-auto mt-5 flex w-full max-w-[950px] flex-wrap items-center justify-center gap-x-2 gap-y-2">
                <span className="w-full text-[10px] font-bold text-white/65 min-[430px]:w-auto sm:mr-1 sm:text-[11px]">
                  Popular Cities:
                </span>

                {popularSearches.map(
                  (item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() =>
                        selectPopular(
                          item
                        )
                      }
                      className="max-w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-[10px] font-medium text-white/85 backdrop-blur-sm transition-colors hover:border-gold hover:bg-gold hover:text-white sm:px-3 sm:text-[11px]"
                    >
                      {item}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          
        </div>
      </section>
    </div>
  )
}

export default Hero
