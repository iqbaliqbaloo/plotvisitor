"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type SetStateAction
} from "react";
import { Sparkles, Pencil, Check, RefreshCw } from "lucide-react";
import type { CreatePropertyValues } from "@/lib/firebase/properties";

type Props = {
  values: CreatePropertyValues;
  onChange: Dispatch<SetStateAction<CreatePropertyValues>>;
};

type Data = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function number(value: unknown): number | null {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function formattedPrice(value: unknown): string {
  const n = number(value);
  if (n === null) return "";

  const format = (v: number) =>
    v.toLocaleString("en-PK", {
      maximumFractionDigits: 2
    });

  if (n >= 10000000) return format(n / 10000000) + " Crore";
  if (n >= 100000) return format(n / 100000) + " Lakh";
  if (n >= 1000) return format(n / 1000) + " Thousand";

  return format(n);
}

function getDetails(data: Data): Data {
  const details = data.propertyDetails;

  if (details && typeof details === "object" && !Array.isArray(details)) {
    return details as Data;
  }

  return {};
}

function getLocation(data: Data): string {
  const location =
    text(data.location) ||
    text(data.areaName) ||
    text(data.address);

  const city = text(data.city);

  if (location && city) {
    if (location.toLowerCase().includes(city.toLowerCase())) {
      return location;
    }
    return `${location}, ${city}`;
  }

  return location || city;
}

function titleSuggestions(data: Data): string[] {
  const subtype = text(data.propertySubtype) ||
    text(data.propertyType) || "Property";

  const location = getLocation(data);
  const size = number(data.size);
  const unit = text(data.sizeUnit);
  const purpose = text(data.purpose).toLowerCase();

  const details = getDetails(data);
  const beds = number(details.Bedrooms) ?? number(data.bedrooms);

  const isRent = purpose.includes("rent");
  const action = isRent ? "for Rent" : "for Sale";

  const sizeText =
    size !== null && unit ? `${size} ${unit}` : "";

  const bedsText =
    beds !== null ? `${beds} Bedroom` : "";

  const suggestions = [
    [sizeText, subtype, action, location ? `in ${location}` : ""],
    [bedsText, subtype, action, location ? `in ${location}` : ""],
    [subtype, action, location ? `in ${location}` : ""]
  ]
    .map(parts => parts.filter(Boolean).join(" ").trim())
    .filter(Boolean);

  return [...new Set(suggestions)].slice(0, 3);
}

function createDescription(data: Data): string {
  const category = text(data.propertyType);
  const subtype = text(data.propertySubtype) ||
    category || "Property";

  const purpose = text(data.purpose).toLowerCase();
  const action = purpose.includes("rent")
    ? "for rent"
    : purpose.includes("sale")
      ? "for sale"
      : "available";

  const details = getDetails(data);
  const location = getLocation(data);

  const size = number(data.size);
  const unit = text(data.sizeUnit);

  const sizeText = size !== null && unit
    ? `${size} ${unit} `
    : "";

  const sentences: string[] = [];

  sentences.push(
    `Explore this ${sizeText}${subtype.toLowerCase()} ${action}` +
    (location ? ` in ${location}` : "") + "."
  );

  const isRoom =
    category === "Apartment" &&
    subtype === "Rental Apartment Room";

  const isPlot = category === "Plot";

  const features: string[] = [];

  if (isRoom) {
    const roomType = text(details["Room Type"]);
    const bathroomType = text(details["Bathroom Type"]);
    const furnishing =
      text(details.Furnishing) || text(data.furnishing);

    if (roomType) features.push(roomType.toLowerCase());
    if (bathroomType) {
      features.push(`${bathroomType.toLowerCase()} bathroom`);
    }
    if (furnishing) {
      features.push(`${furnishing.toLowerCase()} furnishing`);
    }

    if (features.length) {
      sentences.push(
        "Room features include " + features.join(", ") + "."
      );
    }

    const rates: string[] = [];
    const hourly = formattedPrice(details.hourlyRate);
    const daily = formattedPrice(details.dailyRate);

    if (hourly) rates.push(`PKR ${hourly} per hour`);
    if (daily) rates.push(`PKR ${daily} per 24 hours`);

    if (rates.length) {
      sentences.push("Rental rates: " + rates.join(" and ") + ".");
    }
  } else if (isPlot) {
    for (const key of [
      "Possession",
      "Development Status",
      "Road Width",
      "Frontage",
      "Irrigation",
      "Water Source",
      "Road Access",
      "File Status",
      "Transfer Status"
    ]) {
      const value = text(details[key]);
      if (value) features.push(`${key.toLowerCase()}: ${value}`);
    }

    if (features.length) {
      sentences.push(
        "Plot specifications include " +
        features.join(", ") + "."
      );
    }
  } else {
    const beds =
      number(details.Bedrooms) ?? number(data.bedrooms);

    const baths =
      number(details.Bathrooms) ?? number(data.bathrooms);

    if (beds !== null) {
      features.push(
        `${beds} bedroom${beds === 1 ? "" : "s"}`
      );
    }

    if (baths !== null) {
      features.push(
        `${baths} bathroom${baths === 1 ? "" : "s"}`
      );
    }

    const furnishing =
      text(details.Furnishing) || text(data.furnishing);

    const floor =
      text(details["Floor Level"]) ||
      text(details.Floors);

    const parking = text(details.Parking);

    if (furnishing) {
      features.push(`${furnishing.toLowerCase()} furnishing`);
    }

    if (floor) {
      features.push(`floor: ${floor}`);
    }

    if (parking && parking !== "No Parking") {
      features.push(`parking: ${parking}`);
    }

    if (features.length) {
      sentences.push(
        "Property features include " +
        features.join(", ") + "."
      );
    }
  }

  const condition = text(details.condition);
  const year = text(details.yearBuilt);

  if (condition) {
    sentences.push(`Property condition: ${condition}.`);
  }

  if (year) {
    sentences.push(`Year built: ${year}.`);
  }

  const selectionKey =
    `${category}::${text(data.propertySubtype)}`;

  const matchingAmenities =
    details.selectionKey === undefined ||
    details.selectionKey === selectionKey;

  if (matchingAmenities && Array.isArray(details.amenities)) {
    const amenities = details.amenities
      .filter((item): item is string =>
        typeof item === "string"
      )
      .slice(0, 5);

    if (amenities.length) {
      sentences.push(
        "Additional amenities include " +
        amenities.join(", ") + "."
      );
    }
  }

  if (!isRoom) {
    const propertyPrice = formattedPrice(data.price);

    if (propertyPrice) {
      const priceLabel = purpose.includes("rent")
        ? "Rental price"
        : "Asking price";

      sentences.push(
        `${priceLabel}: PKR ${propertyPrice}.`
      );
    }
  }

  if (
    purpose.includes("sale") &&
    details.installments === true
  ) {
    sentences.push("Installment options are available.");
  }

  sentences.push(
    "Contact the advertiser for more information."
  );

  // Respect the existing 500-character limit.
  let result = "";

  for (const sentence of sentences) {
    const next = result
      ? result + " " + sentence
      : sentence;

    if (next.length > 500) continue;
    result = next;
  }

  return result;
}

export default function PropertyDescriptionAssistant({
  values,
  onChange
}: Props) {
  const data = values as unknown as Data;

  const titleKey =
    "title" in data || !("propertyTitle" in data)
      ? "title"
      : "propertyTitle";

  const title = text(data[titleKey]);
  const description = text(data.description);

  const suggestions = useMemo(
    () => titleSuggestions(data),
    [
      data.propertyType,
      data.propertySubtype,
      data.purpose,
      data.location,
      data.areaName,
      data.address,
      data.city,
      data.size,
      data.sizeUnit,
      data.bedrooms,
      data.propertyDetails
    ]
  );

  const generated = useMemo(
    () => createDescription(data),
    [
      data.propertyType,
      data.propertySubtype,
      data.purpose,
      data.location,
      data.areaName,
      data.address,
      data.city,
      data.size,
      data.sizeUnit,
      data.price,
      data.bedrooms,
      data.bathrooms,
      data.furnishing,
      data.propertyDetails
    ]
  );

  const autoFilled = useRef(false);

  // Auto-fill only if the current description is empty.
  // Never replace text the user has already written.
  useEffect(() => {
    if (autoFilled.current) return;
    if (description) return;
    if (!generated) return;

    autoFilled.current = true;

    onChange(previous => {
      if (previous.description?.trim()) return previous;

      return {
        ...previous,
        description: generated
      };
    });
  }, [description, generated, onChange]);

  function updateTitle(nextTitle: string) {
    onChange(previous => ({
      ...previous,
      [titleKey]: nextTitle
    } as CreatePropertyValues));
  }

  function regenerateDescription() {
    if (
      description &&
      !window.confirm(
        "Replace the current description with an updated description based on your property details?"
      )
    ) {
      return;
    }

    onChange(previous => ({
      ...previous,
      description: generated
    }));
  }

  return (
    <section className="mb-6 space-y-5">

      <div className="rounded-2xl border border-[#E3E9F1] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="step3-property-title"
            className="text-sm font-semibold text-[#102B4D]"
          >
            Property Title
          </label>

          <span className="rounded-lg bg-[#FBF4E6] px-3 py-1.5 text-xs font-medium text-[#946D19]">
            Synced with Step 1
          </span>
        </div>

        <div className="relative">
          <input
            id="step3-property-title"
            value={title}
            onChange={e => updateTitle(e.target.value)}
            placeholder="Enter a clear property title"
            className="h-12 w-full rounded-xl border border-[#DCE3ED] bg-white px-4 pr-11 text-sm text-[#102B4D] outline-none transition focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/15"
          />

          <Pencil
            size={16}
            className="pointer-events-none absolute right-4 top-4 text-slate-400"
          />
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-[#B58A2A]" />

            <p className="text-sm font-semibold text-[#102B4D]">
              Suggested Titles
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Select a suggestion or write your own title.
          </p>

          <div className="space-y-2">
            {suggestions.map(suggestion => {
              const selected = title === suggestion;

              return (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => updateTitle(suggestion)}
                  className={
                    "flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition " +
                    (selected
                      ? "border-[#B58A2A] bg-[#FBF4E6] text-[#102B4D]"
                      : "border-[#E3E9F1] bg-white text-slate-700 hover:border-[#B58A2A] hover:bg-[#FFFCF6]")
                  }
                >
                  <span>{suggestion}</span>

                  {selected ? (
                    <Check
                      size={17}
                      className="shrink-0 text-[#B58A2A]"
                    />
                  ) : (
                    <span className="shrink-0 text-xs text-[#946D19]">
                      Use
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E8DAB9] bg-[#FFFCF5] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#F5E8C6] p-3">
              <Sparkles
                size={20}
                className="text-[#946D19]"
              />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#102B4D]">
                Smart Property Description
              </h3>

              <p className="mt-1 text-xs text-slate-600">
                Automatically created from your property details.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={regenerateDescription}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#102B4D] px-5 text-sm font-semibold text-white transition hover:bg-[#1D416B]"
          >
            <RefreshCw size={15} />
            Regenerate
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Your description appears in the editable field below.
          You can change any wording before publishing.
        </p>
      </div>
    </section>
  );
}
