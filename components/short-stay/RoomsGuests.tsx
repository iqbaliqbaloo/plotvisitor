"use client";

import {
  Baby,
  Bath,
  BedDouble,
  DoorOpen,
  Layers,
  Minus,
  PawPrint,
  Plus,
  Users,
} from "lucide-react";

export type RoomsGuestsData = {
  adults: number;
  children: number;
  infants: number;
  petsAllowed: boolean;
  maxPets: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  furnishing: string;
  floor: string;
};

export function defaultRoomsGuests(
  propertyType: string
): RoomsGuestsData {
  return {
    adults: 2,
    children: 0,
    infants: 0,
    petsAllowed: false,
    maxPets: 0,
    bedrooms: propertyType === "Studio" ? 0 : 1,
    beds: 1,
    bathrooms: 1,
    furnishing: "",
    floor: "",
  };
}

export function validRoomsGuests(
  data: RoomsGuestsData,
  propertyType: string,
  spaceType: string
): boolean {
  const minBedrooms =
    propertyType === "Studio" ||
    spaceType === "Shared Room"
      ? 0
      : 1;

  return (
    Number.isInteger(data.adults) &&
    data.adults >= 1 &&
    data.adults + data.children <= 30 &&
    Number.isInteger(data.children) &&
    data.children >= 0 &&
    Number.isInteger(data.infants) &&
    data.infants >= 0 &&
    data.infants <= 10 &&
    Number.isInteger(data.bedrooms) &&
    data.bedrooms >= minBedrooms &&
    data.bedrooms <= 20 &&
    Number.isInteger(data.beds) &&
    data.beds >= 1 &&
    data.beds <= 30 &&
    Number.isFinite(data.bathrooms) &&
    data.bathrooms >= 0.5 &&
    data.bathrooms <= 20 &&
    Number.isInteger(data.bathrooms * 2) &&
    (!data.petsAllowed ||
      (Number.isInteger(data.maxPets) &&
        data.maxPets >= 1 &&
        data.maxPets <= 10)) &&
    ["Furnished", "Semi-furnished", "Unfurnished"].includes(
      data.furnishing
    )
  );
}

type Props = {
  propertyType: string;
  spaceType: string;
  value: RoomsGuestsData;
  onChange: (value: RoomsGuestsData) => void;
};

type CounterKey =
  | "adults"
  | "children"
  | "infants"
  | "maxPets"
  | "bedrooms"
  | "beds"
  | "bathrooms";

export default function RoomsGuests({
  propertyType,
  spaceType,
  value,
  onChange,
}: Props) {
  const isStudio = propertyType === "Studio";

  const isRoom =
    propertyType === "Private Room" ||
    spaceType === "Private Room" ||
    spaceType === "Shared Room";

  const minBedrooms =
    isStudio || spaceType === "Shared Room" ? 0 : 1;

  function update<K extends keyof RoomsGuestsData>(
    key: K,
    nextValue: RoomsGuestsData[K]
  ) {
    onChange({ ...value, [key]: nextValue });
  }

  function counter(
    key: CounterKey,
    title: string,
    subtitle: string,
    Icon: typeof Users,
    min: number,
    max: number,
    increment = 1
  ) {
    const current = value[key] as number;

    return (
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Icon size={23} className="shrink-0 text-[#102B4D]" />
          <div>
            <p className="font-semibold text-[#102B4D]">
              {title}
            </p>
            <p className="text-xs text-gray-500">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={`Decrease ${title}`}
            disabled={current <= min}
            onClick={() =>
              update(key, Math.max(min, current - increment))
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border disabled:opacity-30"
          >
            <Minus size={17} />
          </button>

          <span className="w-8 text-center font-semibold tabular-nums">
            {current}
          </span>

          <button
            type="button"
            aria-label={`Increase ${title}`}
            disabled={current >= max}
            onClick={() =>
              update(key, Math.min(max, current + increment))
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border disabled:opacity-30"
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-semibold text-[#102B4D]">
          Tell us about your space
        </h2>
        <p className="mt-2 text-gray-500">
          Set your guest capacity and describe the rooms.
        </p>
        <p className="mt-2 text-sm font-medium text-[#B58A2A]">
          {propertyType} · {spaceType}
        </p>
      </div>

      <section>
        <h3 className="text-lg font-semibold text-[#102B4D]">
          Guest capacity
        </h3>

        {counter(
          "adults", "Adults", "Maximum adults aged 13+", Users,
          1, 30 - value.children
        )}

        {counter(
          "children", "Children", "Maximum children aged 2–12",
          Baby, 0, 30 - value.adults
        )}

        {counter(
          "infants", "Infants", "Maximum infants under age 2",
          Baby, 0, 10
        )}
      </section>

      <section className="border-t pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PawPrint size={23} className="text-[#102B4D]" />
            <div>
              <p className="font-semibold text-[#102B4D]">
                Are pets allowed?
              </p>
              <p className="text-xs text-gray-500">
                Allow guests to bring pets.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-label="Allow pets"
            aria-checked={value.petsAllowed}
            onClick={() =>
              onChange({
                ...value,
                petsAllowed: !value.petsAllowed,
                maxPets: !value.petsAllowed ? 1 : 0,
              })
            }
            className={`relative h-7 w-12 rounded-full ${
              value.petsAllowed
                ? "bg-[#B58A2A]"
                : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow ${
                value.petsAllowed ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {value.petsAllowed &&
          counter(
            "maxPets", "Maximum pets",
            "Maximum number allowed per booking",
            PawPrint, 1, 10
          )}
      </section>

      <section className="border-t pt-5">
        <h3 className="text-lg font-semibold text-[#102B4D]">
          Rooms and beds
        </h3>

        {counter(
          "bedrooms",
          "Bedrooms",
          isStudio
            ? "Studios can have zero separate bedrooms."
            : "Separate bedrooms included.",
          DoorOpen,
          minBedrooms,
          isRoom ? 1 : 20
        )}

        {counter(
          "beds", "Beds", "Beds available for guests",
          BedDouble, 1, 30
        )}

        {counter(
          "bathrooms", "Bathrooms",
          "Use 0.5 for a half bathroom",
          Bath, 0.5, 20, 0.5
        )}
      </section>

      <section className="space-y-4 border-t pt-5">
        <h3 className="text-lg font-semibold text-[#102B4D]">
          Additional property details
        </h3>

        <div>
          <label
            htmlFor="furnishing"
            className="mb-2 block font-medium text-[#102B4D]"
          >
            Furnishing *
          </label>

          <select
            id="furnishing"
            value={value.furnishing}
            onChange={(event) =>
              update("furnishing", event.target.value)
            }
            className="w-full rounded-xl border bg-white px-4 py-3"
          >
            <option value="">Select furnishing</option>
            <option>Furnished</option>
            <option>Semi-furnished</option>
            <option>Unfurnished</option>
          </select>
        </div>

        {(propertyType === "Apartment" ||
          propertyType === "Studio" ||
          propertyType === "Private Room" ||
          propertyType === "Guest House" ||
          spaceType === "Separate Portion") && (
          <div>
            <label
              htmlFor="property-floor"
              className="mb-2 flex items-center gap-2 font-medium text-[#102B4D]"
            >
              <Layers size={18} />
              Floor (optional)
            </label>

            <input
              id="property-floor"
              value={value.floor}
              onChange={(event) =>
                update("floor", event.target.value)
              }
              placeholder="e.g. Ground floor, 2nd floor"
              className="w-full rounded-xl border px-4 py-3"
            />
          </div>
        )}
      </section>

      <div className="rounded-xl bg-[#FFF8E8] p-4 text-[#102B4D]">
        <p className="font-semibold">
          Maximum guest capacity
        </p>
        <p className="mt-1 text-sm">
          {value.adults + value.children} adults and children,
          plus {value.infants} infants.
        </p>
        <p className="mt-1 text-sm">
          Pets: {value.petsAllowed
            ? `Up to ${value.maxPets}`
            : "Not allowed"}
        </p>
      </div>
    </div>
  );
}