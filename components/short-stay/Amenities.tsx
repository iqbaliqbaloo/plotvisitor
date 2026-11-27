"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";

import {
  Wifi,
  Snowflake,
  Thermometer,
  Tv,
  Droplets,
  BatteryCharging,
  BedDouble,
  Bath,
  CookingPot,
  Shirt,
  Utensils,
  Car,
  ArrowUpDown,
  Sun,
  Trees,
  ShieldCheck,
  Laptop,
  Dumbbell,
  Waves,
  Flame,
  BriefcaseMedical,
  Plug,
  Wind,
  Coffee,
  Plus,
  X,
  Check,
} from "lucide-react";

export type AmenitiesData = {
  selected: string[];
  custom: string[];
};

export function defaultAmenities(): AmenitiesData {
  return {
    selected: [],
    custom: [],
  };
}

const groups: {
  title: string;
  description: string;
  items: {
    name: string;
    icon: LucideIcon;
  }[];
}[] = [
  {
    title: "Essentials",
    description: "Everyday comforts for guests",
    items: [
      { name: "Wi-Fi", icon: Wifi },
      { name: "Air Conditioning", icon: Snowflake },
      { name: "Heating", icon: Thermometer },
      { name: "TV", icon: Tv },
      { name: "Hot Water", icon: Droplets },
      { name: "Electricity Backup", icon: BatteryCharging },
      { name: "Bed Linen", icon: BedDouble },
      { name: "Towels", icon: Bath },
    ],
  },
  {
    title: "Kitchen & Laundry",
    description: "Cooking and washing facilities",
    items: [
      { name: "Kitchen", icon: CookingPot },
      { name: "Refrigerator", icon: Plug },
      { name: "Microwave", icon: Coffee },
      { name: "Washing Machine", icon: Wind },
      { name: "Iron", icon: Shirt },
      { name: "Dining Area", icon: Utensils },
    ],
  },
  {
    title: "Parking & Building",
    description: "Building facilities and accessibility",
    items: [
      { name: "Free Parking", icon: Car },
      { name: "Paid Parking", icon: Car },
      { name: "Elevator", icon: ArrowUpDown },
      { name: "Balcony", icon: Sun },
      { name: "Garden", icon: Trees },
      { name: "Security / CCTV", icon: ShieldCheck },
    ],
  },
  {
    title: "Extra Comfort",
    description: "Additional facilities",
    items: [
      { name: "Workspace", icon: Laptop },
      { name: "Gym", icon: Dumbbell },
      { name: "Swimming Pool", icon: Waves },
      { name: "BBQ Area", icon: Flame },
      { name: "First Aid Kit", icon: BriefcaseMedical },
      { name: "Fire Extinguisher", icon: ShieldCheck },
    ],
  },
];

type Props = {
  value: AmenitiesData;
  onChange: (value: AmenitiesData) => void;
};

export default function Amenities({
  value,
  onChange,
}: Props) {
  const [customName, setCustomName] = useState("");

  function toggle(name: string) {
    const exists = value.selected.includes(name);

    onChange({
      ...value,
      selected: exists
        ? value.selected.filter(item => item !== name)
        : [...value.selected, name],
    });
  }

  function addCustom() {
    const name = customName.trim();

    if (!name) return;

    const exists = [
      ...value.selected,
      ...value.custom,
    ].some(item => item.toLowerCase() === name.toLowerCase());

    if (exists) return;

    onChange({
      selected: [...value.selected, name],
      custom: [...value.custom, name],
    });

    setCustomName("");
  }

  function removeCustom(name: string) {
    onChange({
      selected: value.selected.filter(item => item !== name),
      custom: value.custom.filter(item => item !== name),
    });
  }

  function clearAll() {
    onChange(defaultAmenities());
  }

  return (
    <div className="space-y-7">
      <div>
        <h2 className="text-2xl font-bold text-[#102B4D]">
          What amenities does your property offer?
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Select all facilities your guests can actually use.
          You can choose multiple options.
        </p>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-[#102B4D]">
          {value.selected.length} amenities selected
        </p>

        <button
          type="button"
          onClick={clearAll}
          disabled={value.selected.length === 0}
          className="text-sm font-medium text-red-600 disabled:opacity-40"
        >
          Clear all
        </button>
      </div>

      {groups.map(group => (
        <section
          key={group.title}
          className="border-t border-gray-200 pt-6"
        >
          <h3 className="text-lg font-semibold text-[#102B4D]">
            {group.title}
          </h3>

          <p className="mb-4 mt-1 text-sm text-gray-500">
            {group.description}
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {group.items.map(item => {
              const selected =
                value.selected.includes(item.name);

              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggle(item.name)}
                  className={`relative flex min-h-[108px] flex-col items-center justify-center gap-3 rounded-xl border p-3 text-center transition ${
                    selected
                      ? "border-2 border-[#B58A2A] bg-[#FFF8E8]"
                      : "border-gray-200 bg-white hover:border-[#B58A2A]"
                  }`}
                >
                  <span className="absolute right-2 top-2">
                    {selected ? (
                      <Check
                        size={17}
                        className="text-[#B58A2A]"
                      />
                    ) : null}
                  </span>

                  <Icon
                    size={25}
                    className="text-[#102B4D]"
                  />

                  <span className="text-sm font-medium text-[#102B4D]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section className="border-t border-gray-200 pt-6">
        <h3 className="text-lg font-semibold text-[#102B4D]">
          Other facilities
        </h3>

        <p className="mb-3 mt-1 text-sm text-gray-500">
          Add a facility that is not listed above.
        </p>

        <div className="flex gap-2">
          <input
            value={customName}
            maxLength={50}
            onChange={event => setCustomName(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustom();
              }
            }}
            placeholder="e.g. Water filtration system"
            className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#B58A2A]"
          />

          <button
            type="button"
            onClick={addCustom}
            disabled={!customName.trim()}
            className="flex items-center gap-1 rounded-xl bg-[#102B4D] px-4 py-3 font-medium text-white disabled:opacity-40"
          >
            <Plus size={17} />
            Add
          </button>
        </div>

        {value.custom.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {value.custom.map(name => (
              <span
                key={name}
                className="inline-flex items-center gap-2 rounded-full bg-[#FFF8E8] px-3 py-2 text-sm text-[#102B4D]"
              >
                {name}

                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => removeCustom(name)}
                  className="text-red-600"
                >
                  <X size={15} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <div className="rounded-xl bg-[#F5F7FA] p-4">
        <p className="text-sm font-medium text-[#102B4D]">
          Remember
        </p>

        <p className="mt-1 text-sm text-gray-600">
          Only select amenities that are available to guests.
          You can leave this entire step empty if your property
          does not offer these facilities.
        </p>
      </div>
    </div>
  );
}