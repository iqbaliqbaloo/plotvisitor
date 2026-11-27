"use client";

import {
  Bath, BedDouble, CalendarDays, CheckCircle2,
  Clock3, House, MapPin, Moon, ShieldCheck,
  Star, Users, Wifi,
} from "lucide-react";

import GuestPhotoGallery from "./GuestPhotoGallery";
import type { RoomsGuestsData } from "./RoomsGuests";
import type { AmenitiesData } from "./Amenities";
import type { TitleDescriptionData } from "./TitleDescription";
import type { PricingAvailabilityData, RentalPlan } from "./PricingAvailability";

type Props = {
  city: string;
  area: string;
  roomsGuests: RoomsGuestsData;
  amenities: AmenitiesData;
  titleDescription: TitleDescriptionData;
  pricingAvailability: PricingAvailabilityData;
  onEdit: (step: number) => void;
};

const rentalPlans: {
  id: RentalPlan;
  title: string;
  unit: string;
}[] = [
  { id: "nightly", title: "Nightly stay", unit: "night" },
  { id: "day24", title: "24-hour stay", unit: "24 hours" },
  { id: "weekly", title: "Weekly stay", unit: "week" },
  { id: "monthly", title: "Monthly stay", unit: "month" },
];

function money(value: string): string {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0
    ? `PKR ${amount.toLocaleString("en-PK")}`
    : "Price not set";
}

export default function PremiumGuestPreview({
  city,
  area,
  roomsGuests,
  amenities,
  titleDescription,
  pricingAvailability,
  onEdit,
}: Props) {
  const selectedPlans = rentalPlans.filter(
    (plan) => pricingAvailability.plans[plan.id]
  );

  const primaryPlan =
    selectedPlans.find((plan) => plan.id === "nightly") ??
    selectedPlans[0];

  const allAmenities = Array.from(
    new Set([
      ...amenities.selected,
      ...amenities.custom,
    ])
  );

  const guestCapacity =
    roomsGuests.adults + roomsGuests.children;

  const houseRules = [
    {
      label: "Smoking",
      allowed: pricingAvailability.rules.smoking,
    },
    {
      label: "Parties",
      allowed: pricingAvailability.rules.parties,
    },
    {
      label: "Pets",
      allowed: pricingAvailability.rules.pets,
    },
    {
      label: "Children",
      allowed: pricingAvailability.rules.children,
    },
  ];

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      {/* 1. Actual uploaded property photos */}
      <div className="p-4 sm:p-6">
        <GuestPhotoGallery onAddPhotos={() => onEdit(3)} />
      </div>

      <div className="space-y-8 p-5 pt-1 sm:p-8 sm:pt-2">
        {/* 2. Title and location */}
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B58A2A]">
            Plot Visitor Short Stays
          </p>

          <h2 className="text-2xl font-bold leading-tight text-[#102B4D] sm:text-3xl">
            {titleDescription.title || "Your Property Title"}
          </h2>

          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
            <MapPin size={17} />
            <span>
              {[area, city].filter(Boolean).join(", ") ||
                "Location not selected"}
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Users size={17} />
              {guestCapacity} guests
            </span>
            <span className="flex items-center gap-1.5">
              <BedDouble size={17} />
              {roomsGuests.bedrooms} bedrooms
            </span>
            <span className="flex items-center gap-1.5">
              <House size={17} />
              {roomsGuests.beds} beds
            </span>
            <span className="flex items-center gap-1.5">
              <Bath size={17} />
              {roomsGuests.bathrooms} bathrooms
            </span>
          </div>
        </header>

        {/* 3. Main price and rental options */}
        <section className="rounded-2xl border border-[#E6D9BA] bg-[#FFFCF6] p-5 sm:p-6">
          <p className="text-sm text-gray-500">
            Starting price
          </p>

          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-3xl font-bold text-[#102B4D] sm:text-4xl">
              {primaryPlan
                ? money(pricingAvailability.prices[primaryPlan.id])
                : "Price not set"}
            </span>

            {primaryPlan && (
              <span className="text-sm text-gray-500">
                / {primaryPlan.unit}
              </span>
            )}
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {selectedPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3"
              >
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {plan.id === "nightly" ? (
                    <Moon size={16} />
                  ) : plan.id === "day24" ? (
                    <Clock3 size={16} />
                  ) : (
                    <CalendarDays size={16} />
                  )}
                  {plan.title}
                </div>
                <span className="text-sm font-semibold text-[#102B4D]">
                  {money(pricingAvailability.prices[plan.id])}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Preview prices only. Exact booking totals, fees and
            availability will be calculated during reservation.
          </p>
        </section>

        {/* 4. Rating information */}
        <section className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-6">
          <div className="flex items-center gap-2">
            <Star size={19} className="text-[#B58A2A]" />
            <div>
              <p className="font-semibold text-[#102B4D]">
                New listing
              </p>
              <p className="text-sm text-gray-500">
                No guest reviews yet
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-800">
            Guest review preview
          </span>
        </section>

        {/* 5. Description */}
        <section className="space-y-3">
          <h3 className="text-xl font-bold text-[#102B4D]">
            About this property
          </h3>

          <p className="whitespace-pre-line text-sm leading-7 text-gray-600 sm:text-base">
            {titleDescription.description ||
              "Property description has not been added."}
          </p>

          {titleDescription.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {titleDescription.highlights.map((highlight) => (
                <span
                  key={highlight}
                  className="rounded-full bg-gray-100 px-3 py-2 text-xs font-medium text-[#102B4D]"
                >
                  {highlight}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* 6. Amenities */}
        <section className="space-y-4 border-t border-gray-100 pt-7">
          <h3 className="text-xl font-bold text-[#102B4D]">
            What this place offers
          </h3>

          {allAmenities.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {allAmenities.map((name) => (
                <div
                  key={name}
                  className="flex items-center gap-3 text-sm text-gray-700"
                >
                  {name === "Wi-Fi" ? (
                    <Wifi size={19} className="text-[#B58A2A]" />
                  ) : (
                    <CheckCircle2
                      size={19}
                      className="text-[#B58A2A]"
                    />
                  )}
                  {name}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No amenities selected.
            </p>
          )}
        </section>

        {/* 7. Booking information */}
        <section className="space-y-4 border-t border-gray-100 pt-7">
          <h3 className="text-xl font-bold text-[#102B4D]">
            Booking information
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
                Check-in
              </p>
              <p className="mt-1 font-semibold text-[#102B4D]">
                {pricingAvailability.checkIn}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
                Check-out
              </p>
              <p className="mt-1 font-semibold text-[#102B4D]">
                {pricingAvailability.checkOut}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-[#102B4D]">
              {pricingAvailability.bookingMode === "instant"
                ? "Instant Booking"
                : "Request to Book"}
            </span>

            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-[#102B4D]">
              Minimum {pricingAvailability.minNights} night(s)
            </span>

            <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium capitalize text-[#102B4D]">
              {pricingAvailability.cancellation} cancellation
            </span>
          </div>
        </section>

        {/* 8. House rules */}
        <section className="space-y-4 border-t border-gray-100 pt-7">
          <h3 className="text-xl font-bold text-[#102B4D]">
            House rules
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            {houseRules.map((rule) => (
              <div
                key={rule.label}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-gray-600">
                  {rule.label}
                </span>
                <span className={
                  rule.allowed
                    ? "font-medium text-green-700"
                    : "font-medium text-gray-500"
                }>
                  {rule.allowed ? "Allowed" : "Not allowed"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Privacy and preview notice */}
        <div className="rounded-xl bg-[#F4F7FA] p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={21}
              className="mt-0.5 shrink-0 text-[#102B4D]"
            />
            <div>
              <p className="text-sm font-semibold text-[#102B4D]">
                This is a guest-facing preview
              </p>
              <p className="mt-1 text-xs leading-6 text-gray-600">
                Your exact property address is hidden.
                A real booking button will be added to the
                public property details page after the
                reservation demo is built.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEdit(3)}
          className="w-full rounded-xl border border-gray-200 px-5 py-3 font-semibold text-[#102B4D] hover:bg-gray-50"
        >
          Edit Property Photos
        </button>
      </div>
    </article>
  );
}
