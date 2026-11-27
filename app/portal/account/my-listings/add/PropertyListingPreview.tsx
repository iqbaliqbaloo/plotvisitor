"use client";

import { useEffect, useState } from "react";
import {
  MapPin, BedDouble, Bath, Ruler, Images,
  Video, ExternalLink, Building2, CheckCircle2
} from "lucide-react";
import type { CreatePropertyValues } from "@/lib/firebase/properties";

type Props = {
  values: CreatePropertyValues;
  images: File[];
  existingImageUrls: string[];
  video: File | null;
  existingVideoUrl: string;
};

type Extra = Record<string, unknown>;

function value(input: unknown): string {
  if (typeof input === "string") return input;
  if (typeof input === "number") return String(input);
  return "";
}

function formatMoney(input: unknown): string {
  const n = Number(input);
  if (!Number.isFinite(n) || n <= 0) return "Price on request";

  const fmt = (x: number) =>
    x.toLocaleString("en-PK", { maximumFractionDigits: 2 });

  if (n >= 10000000) return `PKR ${fmt(n / 10000000)} Crore`;
  if (n >= 100000) return `PKR ${fmt(n / 100000)} Lakh`;
  if (n >= 1000) return `PKR ${fmt(n / 1000)} Thousand`;

  return `PKR ${fmt(n)}`;
}

function useFileUrls(files: File[]) {
  const [urls, setUrls] = useState<string[]>([]);

  useEffect(() => {
    const next = files.map(file => URL.createObjectURL(file));
    const timer = window.setTimeout(() => setUrls(next), 0);

    return () => {
      window.clearTimeout(timer);
      next.forEach(url => URL.revokeObjectURL(url));
    };
  }, [files]);

  return urls;
}

function safeUrl(input: unknown): string {
  if (typeof input !== "string") return "";

  try {
    const url = new URL(input);
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function safeVideoLink(input: unknown): string {
  const link = safeUrl(input);
  if (!link) return "";

  const hostname = new URL(link).hostname.toLowerCase();

  const allowed = [
    "youtube.com", "www.youtube.com",
    "m.youtube.com", "youtu.be",
    "www.youtu.be", "vimeo.com",
    "www.vimeo.com", "player.vimeo.com"
  ];

  return allowed.includes(hostname) ? link : "";
}

export default function PropertyListingPreview({
  values,
  images,
  existingImageUrls,
  video,
  existingVideoUrl
}: Props) {
  const data = values as unknown as Extra;
  const details = (data.propertyDetails || {}) as Extra;

  const photos = useFileUrls(images);
  const gallery = [
    ...existingImageUrls.map(safeUrl).filter(Boolean),
    ...photos
  ];

  const [activePhoto, setActivePhoto] = useState(0);
  const [videoObjectUrl, setVideoObjectUrl] = useState("");

  useEffect(() => {
    if (!video) {
      const timer = window.setTimeout(
        () => setVideoObjectUrl(""), 0
      );
      return () => window.clearTimeout(timer);
    }

    const url = URL.createObjectURL(video);
    const timer = window.setTimeout(
      () => setVideoObjectUrl(url), 0
    );

    return () => {
      window.clearTimeout(timer);
      URL.revokeObjectURL(url);
    };
  }, [video]);

  const title =
    value(data.title) ||
    value(data.propertyTitle) ||
    "Untitled Property";

  const category = value(data.propertyType);
  const subtype = value(data.propertySubtype);
  const purpose = value(data.purpose);

  const city = value(data.city);
  const location =
    value(data.location) ||
    value(data.locationAddress) ||
    value(data.address);

  const locationText =
    location && city &&
    !location.toLowerCase().includes(city.toLowerCase())
      ? `${location}, ${city}`
      : location || city || "Location not provided";

  const description = value(data.description);
  const size = value(data.size);
  const sizeUnit = value(data.sizeUnit);

  const isRoom =
    category === "Apartment" &&
    subtype === "Rental Apartment Room";

  const matching =
    details.selectionKey === undefined ||
    details.selectionKey === `${category}::${subtype}`;

  const amenities =
    matching && Array.isArray(details.amenities)
      ? details.amenities.filter(
          (item): item is string => typeof item === "string"
        )
      : [];

  const excludedKeys = new Set([
    "amenities", "selectionKey", "installments",
    "hourlyRate", "dailyRate", "rentalPlans",
    "videoLink"
  ]);

  const specs = matching
    ? Object.entries(details)
        .filter(([key, val]) =>
          !excludedKeys.has(key) &&
          val !== "" &&
          val !== null &&
          val !== undefined &&
          !Array.isArray(val) &&
          typeof val !== "boolean"
        )
        .map(([key, val]) => ({
          label: key.replace(/([a-z])([A-Z])/g, "$1 $2"),
          value: String(val)
        }))
    : [];

  const beds = Number(data.bedrooms);
  const baths = Number(data.bathrooms);

  const link = safeVideoLink(details.videoLink);
  const savedVideo = safeUrl(existingVideoUrl);

  const hasMediaVideo = Boolean(videoObjectUrl || savedVideo);

  const currentIndex = Math.min(
    activePhoto,
    Math.max(gallery.length - 1, 0)
  );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#102B4D]">
            Review Your Listing
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Preview the information buyers will see after approval.
          </p>
        </div>

        <span className="rounded-full border border-[#E7D8B4] bg-[#FBF4E6] px-3 py-1.5 text-xs font-semibold text-[#946D19]">
          Listing Preview
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E1E7EF] bg-white shadow-sm">

        {/* PHOTO GALLERY */}
        <div className="grid gap-2 bg-slate-50 p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#EDF1F5]">
            {gallery.length ? (
              <img
                src={gallery[currentIndex]}
                alt={`${title} — property photo ${currentIndex + 1}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-slate-400">
                <Building2 size={42} />
                <p className="text-sm">No property photos added</p>
              </div>
            )}

            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-black/65 px-3 py-1.5 text-xs font-medium text-white">
              <Images size={14} />
              {gallery.length ? currentIndex + 1 : 0} / {gallery.length}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-rows-2">
            {[0, 1, 2, 3].map(index => (
              <button
                type="button"
                key={index}
                disabled={!gallery[index]}
                onClick={() => setActivePhoto(index)}
                className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[#EDF1F5] disabled:cursor-default sm:aspect-auto"
                aria-label={`View property photo ${index + 1}`}
              >
                {gallery[index] ? (
                  <img
                    src={gallery[index]}
                    alt={`Property thumbnail ${index + 1}`}
                    className="h-full w-full object-cover transition-transform hover:scale-105"
                  />
                ) : (
                  <Images className="mx-auto size-6 text-slate-300" />
                )}
              </button>
            ))}
          </div>
        </div>

        {gallery.length > 4 && (
          <div className="flex flex-wrap gap-2 border-b border-[#E7ECF2] px-4 py-3">
            {gallery.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setActivePhoto(index)}
                className={
                  "flex size-8 items-center justify-center rounded-lg border text-xs " +
                  (currentIndex === index
                    ? "border-[#B58A2A] bg-[#FBF4E6] font-semibold text-[#102B4D]"
                    : "border-slate-200 text-slate-500")
                }
              >
                {index + 1}
              </button>
            ))}
          </div>
        )}

        {/* PROPERTY HEADER */}
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-[#102B4D] px-3 py-1.5 text-xs font-semibold text-white">
              {purpose === "Sale" ? "For Sale" : "For Rent"}
            </span>

            <span className="text-xs font-medium text-slate-500">
              {category} {subtype ? `› ${subtype}` : ""}
            </span>
          </div>

          <div className="space-y-2">
            {!isRoom && (
              <h3 className="text-2xl font-bold tracking-tight text-[#102B4D]">
                {formatMoney(data.price)}
              </h3>
            )}

            {isRoom && (
              <div className="flex flex-wrap gap-3 text-lg font-bold text-[#102B4D]">
                {Number(details.hourlyRate) > 0 && (
                  <span>{formatMoney(details.hourlyRate)} / Hour</span>
                )}
                {Number(details.dailyRate) > 0 && (
                  <span>{formatMoney(details.dailyRate)} / 24 Hours</span>
                )}
              </div>
            )}

            <h3 className="text-lg font-semibold text-slate-900">
              {title}
            </h3>

            <div className="flex items-start gap-2 text-sm text-slate-500">
              <MapPin className="mt-0.5 size-4 shrink-0" />
              <span>{locationText}</span>
            </div>
          </div>

          {/* QUICK SPECIFICATIONS */}
          <div className="flex flex-wrap gap-4 border-y border-[#E7ECF2] py-4 text-sm text-[#33465F]">
            {category !== "Plot" && !isRoom && Number.isFinite(beds) && beds > 0 && (
              <span className="flex items-center gap-2">
                <BedDouble size={17} />
                {beds} Beds
              </span>
            )}

            {category !== "Plot" && !isRoom && Number.isFinite(baths) && baths > 0 && (
              <span className="flex items-center gap-2">
                <Bath size={17} />
                {baths} Baths
              </span>
            )}

            {size && (
              <span className="flex items-center gap-2">
                <Ruler size={17} />
                {size} {sizeUnit}
              </span>
            )}
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-2">
            <h4 className="text-base font-semibold text-[#102B4D]">
              About This Property
            </h4>

            <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {description || "No description provided."}
            </p>
          </div>

          {/* DETAILED SPECIFICATIONS */}
          {specs.length > 0 && (
            <div className="space-y-3 border-t border-[#E7ECF2] pt-5">
              <h4 className="text-base font-semibold text-[#102B4D]">
                Property Specifications
              </h4>

              <div className="grid gap-x-6 sm:grid-cols-2">
                {specs.map(spec => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-3 border-b border-[#EEF1F5] py-3 text-sm"
                  >
                    <span className="text-slate-500">
                      {spec.label}
                    </span>

                    <span className="text-right font-medium text-[#102B4D]">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AMENITIES */}
          {amenities.length > 0 && (
            <div className="space-y-3 border-t border-[#E7ECF2] pt-5">
              <h4 className="text-base font-semibold text-[#102B4D]">
                Features & Amenities
              </h4>

              <div className="grid gap-3 sm:grid-cols-2">
                {amenities.map(item => (
                  <div key={item} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="size-4 shrink-0 text-[#B58A2A]" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIDEO */}
          {(hasMediaVideo || link) && (
            <div className="space-y-3 border-t border-[#E7ECF2] pt-5">
              <div className="flex items-center gap-2">
                <Video size={18} className="text-[#B58A2A]" />
                <h4 className="text-base font-semibold text-[#102B4D]">
                  Property Video
                </h4>
              </div>

              {hasMediaVideo && (
                <video
                  key={videoObjectUrl || savedVideo}
                  controls
                  preload="metadata"
                  playsInline
                  className="aspect-video w-full rounded-xl bg-slate-950"
                  src={videoObjectUrl || savedVideo}
                />
              )}

              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E3E9F1] px-4 py-3 text-sm font-semibold text-[#102B4D] hover:bg-[#FBF4E6]"
                >
                  <ExternalLink size={16} />
                  Watch Property Video
                </a>
              )}
            </div>
          )}

          {details.installments === true && purpose === "Sale" && (
            <div className="rounded-xl border border-[#E8DAB9] bg-[#FFFCF5] px-4 py-3 text-sm font-semibold text-[#946D19]">
              Available on Installments
            </div>
          )}

        </div>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        This preview uses your entered listing details and selected media.
        The public property page may display some elements differently.
        Your listing becomes public only after the required approval.
      </p>
    </section>
  );
}
