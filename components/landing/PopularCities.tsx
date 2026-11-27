"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import {
  type FirebaseProperty,
  watchHomepageApprovedProperties,
} from "@/lib/firebase/properties";

import ApprovedCitiesCarousel, {
  type ApprovedCity,
} from "@/components/landing/ApprovedCitiesCarousel";

const preferredCities = [
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Karachi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
];



export default function PopularCities({
  initialCities,
}: {
  initialCities?: ApprovedCity[]
} = {}) {
  const [properties, setProperties] = useState<FirebaseProperty[]>([]);
  const [loading, setLoading] = useState(initialCities === undefined);
  const [error, setError] = useState(false);

  // Preserve existing approved-property live subscription
  useEffect(() => {
    if (initialCities !== undefined) return;
    return watchHomepageApprovedProperties(
      (liveProperties) => {
        setProperties(liveProperties);
        setError(false);
        setLoading(false);
      },
      (watchError) => {
        console.error("Unable to load popular cities:", watchError);
        setError(true);
        setLoading(false);
      }
    );
  }, [initialCities]);

  // Derive real counts from the approved properties provided by Firebase
  const cities = useMemo<ApprovedCity[]>(() => {
    if (initialCities !== undefined) {
      return ["Lahore", "Karachi", "Gujranwala", "Multan"].map(name => {
        const existing = initialCities.find(
          city => city.name.trim().toLowerCase() === name.toLowerCase()
        );

        return {
          ...existing,
          name,
          count: existing?.count ?? 0,
          href: `/portal/properties/search?city=${encodeURIComponent(name)}`,
        };
      });
    }
    const counts = new Map<
      string,
      { name: string; count: number }
    >();

    const seen = new Set<string>();

    for (const property of properties) {
      if (property.approvalStatus?.trim().toLowerCase() !== "approved") continue;

      const id = String(property.propertyId || property.id || "").trim();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const rawCity = property.city?.trim();

      if (!rawCity) continue;

      const key = rawCity.toLocaleLowerCase("en");

      const existing = counts.get(key);

      if (existing) {
        existing.count += 1;
      } else {
        const preferred = preferredCities.find(
          (city) => city.toLowerCase() === key
        );

        counts.set(key, {
          name: preferred ?? rawCity,
          count: 1,
        });
      }
    }

    return ["Lahore", "Karachi", "Gujranwala", "Multan"].map(name => ({
      name,
      count: counts.get(name.toLowerCase())?.count ?? 0,
      href: `/portal/properties/search?city=${encodeURIComponent(name)}`,
    }));
  }, [properties, initialCities]);

  return (
    <section
      aria-labelledby="pv-popular-cities-heading"
      className="relative overflow-hidden bg-white py-3 sm:py-4"
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Preserve the existing section heading and description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mb-2 flex flex-col gap-2 md:flex-row md:items-end md:justify-between"
        >
          <div className="mx-auto max-w-[1200px] text-center">
            <div className="flex items-center justify-center gap-3">
              <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
              <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">
                Popular Cities
              </p>
              <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
            </div>

            <h2
              id="pv-popular-cities-heading"
              className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]"
            >
              Explore property across Pakistan&apos;s{" "}
              <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
                top cities.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 210 14"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]"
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
              These city cards are built from currently approved PlotVisitor listings.
            </p>
          </div>
</motion.div>

        {/* New horizontal carousel, using real approved city counts */}
        {loading ? (
          <div
            aria-label="Loading cities"
            className="flex gap-3.5 overflow-hidden py-3"
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[150px] w-[315px] shrink-0 animate-pulse rounded-[15px] border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-7 text-center text-sm text-slate-600"
          >
            City listings could not be loaded. Please try again later.
          </div>
        ) : cities.length > 0 ? (
          <ApprovedCitiesCarousel cities={cities} />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-7 text-center">
            <p className="text-sm text-slate-500">
              No approved city listings are currently available.
            </p>
          </div>
        )}

        {/* Standard section action - below cards */}
        <div className="mt-4 flex justify-center sm:mt-6">
          <Link
            href="/portal/properties/search"
            className="pv-home-action group inline-flex min-h-11 w-full max-w-[280px] items-center justify-center gap-2 rounded-[16px] border border-[#D5A52A] px-5 py-2 text-center text-[13px] font-semibold text-[#0B1F3A] shadow-sm sm:min-h-12 sm:min-w-[240px] sm:text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A]"
          >
            Explore All Locations
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}