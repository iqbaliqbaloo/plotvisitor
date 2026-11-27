"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

export type ApprovedCity = {
  name: string;
  count: number;
  href: string;
};

type Props = {
  cities: ApprovedCity[];
};

const landmarks: Record<string, string> = {
  lahore: "minar",
  islamabad: "mosque",
  rawalpindi: "fort",
  karachi: "mazar",
  faisalabad: "clock",
  multan: "shrine",
  peshawar: "fort",
  quetta: "mountain",
};

function Landmark({ city }: { city: string }) {
  const type = landmarks[city.trim().toLowerCase()] ?? "buildings";

  return (
    <svg
      viewBox="0 0 150 150"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-sm:[&_path:nth-of-type(odd)]:stroke-[#C7952B] max-sm:[&_path:nth-of-type(even)]:stroke-[#15365A] group-hover:[&_path]:stroke-white group-focus-visible:[&_path]:stroke-white"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {type === "minar" && (
        <>
          <path d="M10 146h130M75 8l-7 17h14L75 8ZM68 25l-5 18h24l-5-18M63 43l-7 23h38l-7-23M56 66l-8 25h54l-8-25M48 91l-10 27h74l-10-27M38 118l-12 26h98l-12-26M75 8v136" />
          <path d="M64 44l22 20M86 44 64 64M56 69l38 20M94 69 56 89M48 95l54 20M102 95 48 115M35 122l78 21M113 122 35 143" />
        </>
      )}

      {type === "mosque" && (
        <>
          <path d="M5 146h140M15 146l60-82 60 82M32 146l43-58 43 58M49 146l26-35 26 35M75 64v82" />
          <path d="M18 144V60l-4-20-4 20v84M132 144V60l-4-20-4 20v84M5 76h25M120 76h25M61 146v-23h28v23" />
          <path d="M28 131 75 67l47 64" />
        </>
      )}

      {type === "mazar" && (
        <>
          <path d="M5 146h140M20 140h110M27 140V93h96v47M17 93h116M36 93V73l39-32 39 32v20" />
          <path d="M48 77h54M58 77l17-23 17 23M48 140v-32h54v32M60 140v-25h30v25M17 146V94M133 146V94" />
          <path d="M8 145v-19h10M132 126h10v19" />
        </>
      )}

      {type === "clock" && (
        <>
          <path d="M6 146h138M59 146V48h32v98M49 146V61h10M91 61h10v85M52 48h46L75 16 52 48ZM75 16V5" />
          <circle cx="75" cy="83" r="13" />
          <path d="M75 75v9l7 5M65 146v-23h20v23M15 146v-25h34v25M101 121h34v25M19 121v-16h26v16M105 105h26v16" />
        </>
      )}

      {type === "shrine" && (
        <>
          <path d="M5 146h140M22 146V72h106v74M16 72h118M35 72q2-40 40-52 38 12 40 52M44 70q5-29 31-40 26 11 31 40M75 20V5" />
          <path d="M60 146v-42h30v42M31 90h17v18H31zM102 90h17v18h-17zM22 119h106M14 146h122" />
        </>
      )}

      {type === "fort" && (
        <>
          <path d="M5 146h140M18 146V48h114v98M12 48h126M18 48V31h19v17M48 48V31h19v17M82 48V31h19v17M113 48V31h19v17" />
          <path d="M59 146v-50h32v50M59 96q16-23 32 0M29 74h16M105 74h16M29 103v18M117 103v18M15 146V87h-10M135 87h10v59" />
        </>
      )}

      {type === "mountain" && (
        <>
          <path d="M4 146h142M6 131l39-65 25 37 26-68 44 96M28 95l17-29 13 20M80 77l16-42 19 39" />
          <path d="M6 133q22-17 46 0t48 0q22-14 42 2M18 144q25-12 49 0t49-1" />
        </>
      )}

      {type === "buildings" && (
        <>
          <path d="M5 146h140M18 146V62h31v84M53 146V25h43v121M100 146V75h33v71" />
          <path d="M26 76h13M26 90h13M26 104h13M26 118h13M64 42h20M64 59h20M64 76h20M64 93h20M64 110h20M110 91h13M110 108h13M110 125h13" />
        </>
      )}
    </svg>
  );
}

export default function ApprovedCitiesCarousel({ cities }: Props) {
  const track = useRef<HTMLDivElement>(null);

  function scroll(direction: number) {
    const element = track.current;
    if (!element) return;

    const card = element.querySelector<HTMLElement>("[data-city-card]");
    const distance = card
      ? card.getBoundingClientRect().width + 14
      : 320;

    element.scrollBy({
      left: direction * distance,
      behavior: "smooth",
    });
  }

  if (!cities.length) return null;

  return (
    <div className="w-full">
      <div className="hidden">
        <button
          type="button"
          aria-label="Scroll cities left"
          onClick={() => scroll(-1)}
          className="flex size-9 items-center justify-center rounded-full border border-[#DCE3EB] bg-white text-[#0B1F3A] transition-colors duration-200 hover:border-[#D5A52A] hover:bg-[#0B1F3A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
        >
          <ArrowLeft size={17} />
        </button>

        <button
          type="button"
          aria-label="Scroll cities right"
          onClick={() => scroll(1)}
          className="flex size-9 items-center justify-center rounded-full border border-[#DCE3EB] bg-white text-[#0B1F3A] transition-colors duration-200 hover:border-[#D5A52A] hover:bg-[#0B1F3A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
        >
          <ArrowRight size={17} />
        </button>
      </div>

      <div
        ref={track}
        role="region"
        aria-label="Explore approved properties by city"
        tabIndex={0}
        className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] [scrollbar-width:thin]"
      >
        {cities.map((city) => (
          <Link
            key={city.name}
            data-city-card
            href={city.href}
            aria-label={`Explore ${city.count} approved properties in ${city.name}`}
            className="group relative isolate flex min-h-[150px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#D7DFE8] bg-white p-2.5 sm:p-4 text-[#0B1F3A] transition-[background-color,border-color,color] duration-300 hover:border-[#0B1F3A] hover:bg-[#0B1F3A] hover:text-white focus-visible:border-[#0B1F3A] focus-visible:bg-[#0B1F3A] focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] "
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-1 z-0 h-[85px] w-[75px] sm:h-[125px] sm:w-[115px] text-[#C7952B] opacity-[0.38] sm:text-[#75869B] sm:opacity-[0.17] transition-[opacity,color] duration-300 group-hover:text-[#FFFFFF] group-hover:opacity-90 group-focus-visible:text-[#FFFFFF] group-focus-visible:opacity-90"
            >
              <Landmark city={city.name} />
            </div>

            <div className="relative z-10">
              <p className="text-[9px] font-semibold text-[#718096] sm:text-[11px] transition-colors duration-300 group-hover:text-[#E2B94E] group-focus-visible:text-[#E2B94E]">
                Approved properties
              </p>

              <h3 className="mt-1.5 break-words text-[17px] font-extrabold leading-tight tracking-tight sm:text-[23px] sm:leading-none">
                {city.name}
              </h3>

              <p className="mt-1.5 text-[13px] font-medium text-[#56667B] transition-colors duration-300 group-hover:text-white group-focus-visible:text-white">
                {city.count.toLocaleString("en-PK")}{" "}
                {city.count === 1 ? "Listing" : "Listings"}
              </p>
            </div>

            <span className="relative z-10 mt-auto inline-flex w-fit items-center gap-2 border-b border-[#D5A52A] pb-1 text-[12px] font-semibold transition-colors duration-300 group-hover:text-[#EFC65C] group-focus-visible:text-[#EFC65C]">
              Explore Properties
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>

      <p className="mt-0.5 text-center text-[10px] text-[#7A8799]">
        
      </p>
    </div>
  );
}