"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Plus, X, Check } from "lucide-react";
import type { CreatePropertyValues } from "@/lib/firebase/properties";

type DetailValue = string | number | boolean | string[];
type Details = Record<string, DetailValue>;

type Props = {
  values: CreatePropertyValues;
  onChange: Dispatch<SetStateAction<CreatePropertyValues>>;
};

const specifications: Record<string, string[]> = {
  House: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  "Upper Portion": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  "Lower Portion": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  Farmhouse: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  Villa: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  Townhouse: ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],

  Flat: ["Bedrooms", "Bathrooms", "Floor Level", "Parking", "Furnishing"],
  "Studio Apartment": ["Bathrooms", "Floor Level", "Furnishing"],
  Penthouse: ["Bedrooms", "Bathrooms", "Floor Level", "Parking", "Furnishing"],
  "Duplex Apartment": ["Bedrooms", "Bathrooms", "Floors", "Parking", "Furnishing"],
  "Serviced Apartment": ["Bedrooms", "Bathrooms", "Floor Level", "Furnishing"],
  "Rental Apartment Room": [
    "Room Type", "Bathroom Type", "Furnishing", "Floor Level"
  ],

  "Residential Plot": ["Possession", "Development Status", "Road Width"],
  "Commercial Plot": [
    "Possession", "Development Status", "Road Width", "Frontage"
  ],
  "Agricultural Land": ["Irrigation", "Water Source", "Road Access"],
  "Industrial Plot": ["Development Status", "Power Supply", "Road Access"],
  "Plot File": ["File Status", "Transfer Status"],

  Shop: ["Floor Level", "Frontage", "Washroom"],
  Office: ["Floor Level", "Furnishing", "Parking", "Meeting Rooms"],
  Showroom: ["Floor Level", "Frontage", "Parking"],
  Warehouse: ["Clear Height", "Loading Access", "Power Supply"],
  Factory: ["Power Supply", "Loading Access", "Covered Area"],
  Building: ["Floors", "Parking", "Covered Area"],
  Plaza: ["Floors", "Parking", "Covered Area"],
};

const floors = [
  "Ground", "1 Floor", "2 Floors", "3 Floors", "4 Floors",
  "1 Floor + Basement", "2 Floors + Basement",
  "3 Floors + Basement", "4 Floors + Basement"
];

const floorLevels = [
  "Basement", "Lower Ground", "Ground", "1st", "2nd",
  "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th+"
];

const options: Record<string, string[]> = {
  Bedrooms: Array.from({ length: 13 }, (_, i) => String(i)),
  Bathrooms: Array.from({ length: 7 }, (_, i) => String(i)),
  Floors: floors,
  "Floor Level": floorLevels,
  Parking: ["No Parking", "1 Car", "2 Cars", "3 Cars", "4 Cars", "5+ Cars"],
  Furnishing: ["Furnished", "Semi Furnished", "Unfurnished"],
  "Room Type": ["Private Room", "Shared Room"],
  "Bathroom Type": ["Attached", "Shared"],
  Possession: ["Available", "Not Available"],
  "Development Status": ["Developed", "Under Development", "Undeveloped"],
  "Road Width": ["20 ft", "30 ft", "40 ft", "60 ft", "80 ft+"],
  Frontage: ["Under 10 ft", "10-20 ft", "20-30 ft", "30-40 ft", "40+ ft"],
  Irrigation: ["Canal", "Tube Well", "Both", "Rainfed"],
  "Water Source": ["Canal", "Tube Well", "Other"],
  "Road Access": ["Paved Road", "Unpaved Road", "None"],
  "Power Supply": ["Single Phase", "Three Phase", "Industrial", "Not Available"],
  "File Status": ["Allocated", "Non-Allocated", "Balloted", "Unballoted"],
  "Transfer Status": ["Transferable", "Restricted"],
  Washroom: ["Available", "Not Available"],
  "Meeting Rooms": ["None", "1", "2", "3", "4+"],
  "Clear Height": ["Under 12 ft", "12-20 ft", "20-30 ft", "30+ ft"],
  "Loading Access": ["Truck", "Container", "Both"],
  "Covered Area": ["Under 1000 sq ft", "1000-5000 sq ft", "5000+ sq ft"]
};

const amenities: Record<string, string[]> = {
  "Main Features": [
    "Air Conditioning", "Central Heating", "Furnished",
    "Double Glazed Windows", "Basement", "Terrace",
    "Living Area", "Electricity Backup", "Water Supply"
  ],
  "Community Features": [
    "Gated Community", "Community Lawn", "Gym",
    "Swimming Pool", "Play Area", "Security"
  ],
  Rooms: [
    "Drawing Room", "Dining Room", "Study Room",
    "Store Room", "Laundry Room", "Servant Quarter"
  ],
  "Safety & Security": [
    "CCTV", "Security Guard", "Fire Extinguisher",
    "Smoke Alarm", "Secure Entrance"
  ],
  "Room Features": [
    "Air Conditioning", "Wi-Fi", "Heating", "Bed",
    "Wardrobe", "Balcony", "Attached Bathroom",
    "Electricity Backup"
  ],
  "Building Features": [
    "Lift / Elevator", "Parking", "Generator",
    "CCTV", "Security Guard", "Fire Safety"
  ],
  Convenience: [
    "Kitchen Access", "Laundry", "Housekeeping",
    "Water Filtration", "Internet", "TV / Lounge"
  ],
  "Plot Features": [
    "Corner Plot", "Park Facing", "Main Boulevard",
    "Electricity", "Water Supply", "Gas",
    "Sewerage", "Boundary Wall"
  ],
  "Agricultural Features": [
    "Canal Water", "Tube Well", "Farm Road",
    "Boundary Wall", "Electricity", "Farmhouse"
  ],
  "Commercial Facilities": [
    "Parking", "Generator", "Lift / Elevator",
    "CCTV", "Security", "Fire Safety",
    "Loading Area", "Three Phase Electricity"
  ],
};

const installmentEligibleSubtypes = new Set([
  "House",
  "Upper Portion",
  "Lower Portion",
  "Farmhouse",
  "Villa",
  "Townhouse",
  "Flat",
  "Studio Apartment",
  "Penthouse",
  "Duplex Apartment",
  "Serviced Apartment",
  "Residential Plot",
  "Commercial Plot",
  "Industrial Plot",
  "Shop",
  "Office",
  "Showroom",
  "Building",
  "Plaza"
]);

// Amenities that do not apply to certain subcategories.
const excludedBySubtype: Record<string, string[]> = {
  "Upper Portion": ["Basement"],
  "Lower Portion": ["Terrace"],
  "Studio Apartment": [
    "Servant Quarter", "Drawing Room", "Dining Room",
    "Store Room", "Basement"
  ],
  "Flat": ["Basement", "Servant Quarter"],
  "Penthouse": ["Basement"],
  "Rental Apartment Room": ["Loading Area", "Three Phase Electricity"],
  "Shop": ["Loading Area"],
  "Office": ["Loading Area"],
  "Showroom": ["Loading Area"],
  "Warehouse": ["Lift / Elevator"],
  "Agricultural Land": ["Park Facing", "Community Lawn"]
};
function getAmenityGroups(category: string, subtype: string) {
  if (subtype === "Rental Apartment Room") {
    return ["Room Features", "Building Features", "Convenience", "Safety & Security"];
  }

  if (subtype === "Agricultural Land") return ["Agricultural Features"];

  if (category === "Plot") return ["Plot Features"];

  if (category === "Commercial") {
    return ["Commercial Facilities", "Safety & Security"];
  }

  if (category === "Apartment") {
    return ["Main Features", "Building Features", "Convenience", "Safety & Security"];
  }

  return ["Main Features", "Community Features", "Rooms", "Safety & Security"];
}

function priceShort(n: number) {
  if (!Number.isFinite(n) || n <= 0) return "";
  if (n >= 10000000) return (n / 10000000).toFixed(2) + " Crore";
  if (n >= 100000) return (n / 100000).toFixed(2) + " Lakh";
  if (n >= 1000) return (n / 1000).toFixed(2) + " Thousand";
  return n.toLocaleString("en-PK");
}

const ones = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six",
  "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen"
];

const tens = [
  "", "", "Twenty", "Thirty", "Forty", "Fifty",
  "Sixty", "Seventy", "Eighty", "Ninety"
];

function underThousand(n: number): string {
  if (n < 20) return ones[n];
  if (n < 100) {
    return tens[Math.floor(n / 10)] +
      (n % 10 ? " " + ones[n % 10] : "");
  }

  return ones[Math.floor(n / 100)] + " Hundred" +
    (n % 100 ? " " + underThousand(n % 100) : "");
}

function priceWords(value: number): string {
  if (!Number.isSafeInteger(value) || value <= 0) return "";

  let remaining = value;
  const words: string[] = [];

  const scales: [number, string][] = [
    [100000000000, "Kharab"],
    [1000000000, "Arab"],
    [10000000, "Crore"],
    [100000, "Lakh"],
    [1000, "Thousand"]
  ];

  for (const [scale, label] of scales) {
    const count = Math.floor(remaining / scale);

    if (count > 0) {
      words.push(underThousand(count) + " " + label);
      remaining %= scale;
    }
  }

  if (remaining > 0) words.push(underThousand(remaining));
  return words.join(" ") + " Rupees Only";
}

const inputStyle =
  "h-12 w-full rounded-xl border border-[#DCE3ED] bg-white px-4 text-sm text-[#102B4D] shadow-sm transition-colors duration-150 outline-none hover:border-[#AAB8C9] focus:border-[#B58A2A] focus:ring-2 focus:ring-[#B58A2A]/15 disabled:bg-slate-50";

function SelectField({
  label,
  value,
  choices,
  onChange,
  optional = false
}: {
  label: string;
  value: string;
  choices: string[];
  onChange: (value: string) => void;
  optional?: boolean;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-[13px] font-semibold text-[#33465F]">
        {label}
        {optional && <span className="text-slate-400"> — optional</span>}
      </span>

      <select className={`${inputStyle} cursor-pointer`} value={value}
        onChange={e => onChange(e.target.value)}>
        <option value="">Select {label.toLowerCase()}</option>
        {choices.map(item => (
          <option value={item} key={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}

function Panel({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E3E9F1] bg-white p-5 shadow-sm sm:p-6">
      <h3 className="mb-5 text-base font-semibold tracking-tight text-[#102B4D]">{title}</h3>
      {children}
    </section>
  );
}

export default function DynamicPropertyDetails({ values, onChange }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState("");
  const [pending, setPending] = useState<string[]>([]);

  const category = String(values.propertyType || "");
  const subtype = String(values.propertySubtype || "");
  const isRoom = category === "Apartment" &&
    subtype === "Rental Apartment Room";
  const isPlot = category === "Plot";
  const isSale = String(values.purpose).toLowerCase().includes("sale");

  const details = (values.propertyDetails || {}) as Details;
  const groups = getAmenityGroups(category, subtype);

  // Identifies the exact property category and subcategory.
  const selectionKey = `${category}::${subtype}`;

  const selectedAmenities =
    details.selectionKey === selectionKey &&
    Array.isArray(details.amenities)
      ? details.amenities as string[]
      : [];

  // Reset category-specific selections when Step 1 changes.
  // Works even if Step 2 unmounts between navigation steps.
  useEffect(() => {
    if (!category || !subtype) return;
    if (details.selectionKey === selectionKey) return;

    onChange(previous => {
      const saved = (previous.propertyDetails || {}) as Details;

      if (saved.selectionKey === selectionKey) {
        return previous;
      }

      return {
        ...previous,
        propertyDetails: {
          ...previous.propertyDetails,
          amenities: [],
          installments: false,
          selectionKey
        }
      };
    });
  }, [
    category,
    subtype,
    selectionKey,
    details.selectionKey,
    onChange
  ]);

  const get = (key: string) => String(details[key] ?? "");

  function update(key: string, value: DetailValue) {
    onChange(previous => ({
      ...previous,
      propertyDetails: {
        ...previous.propertyDetails,
        [key]: value
      }
    }));
  }

  function updateSpecification(name: string, value: string) {
    onChange(previous => {
      const next = {
        ...previous,
        propertyDetails: {
          ...previous.propertyDetails,
          [name]: value
        }
      };

      if (name === "Bedrooms") {
        next.bedrooms = Number(value);
      }

      if (name === "Bathrooms") {
        next.bathrooms = Number(value);
      }

      if (name === "Furnishing") {
        next.furnishing = value as CreatePropertyValues["furnishing"];
      }

      if (name === "Floors" || name === "Floor Level") {
        next.floor = value;
      }

      if (name === "Parking") {
        next.parkingCapacity = value;
      }

      return next;
    });
  }

  function openAmenities() {
    setPending([...selectedAmenities]);
    setActiveGroup(groups[0]);
    setModalOpen(true);
  }

  const plans = Array.isArray(details.rentalPlans)
    ? details.rentalPlans as string[]
    : ["24 Hours"];

  function togglePlan(plan: string) {
    const next = plans.includes(plan)
      ? plans.filter(item => item !== plan)
      : [...plans, plan];

    update("rentalPlans", next);
  }

  const fields = specifications[subtype] || [];

  useEffect(() => {
    if (!modalOpen) return;

    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") setModalOpen(false);
    }

    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, [modalOpen]);

  return (
    <div className="space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#102B4D]">
            Property Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter price, size and property specifications.
          </p>
        </div>

        <span className="rounded-lg bg-[#FBF4E6] px-3 py-2 text-xs font-medium text-[#102B4D]">
          {category} › {subtype}
        </span>
      </div>

      {!subtype ? (
        <Panel title="Property Type Required">
          <p className="text-sm text-slate-600">
            Please select a category and subcategory in Basic Information.
          </p>
        </Panel>
      ) : (
        <>
          <Panel title={isRoom ? "Rental Plan & Pricing" : "Price & Area"}>

            {isRoom ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-500">
                  Choose Hourly, 24 Hours, or both.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  {["Hourly", "24 Hours"].map(plan => (
                    <button key={plan} type="button"
                      onClick={() => togglePlan(plan)}
                      className={
                        "flex h-12 items-center justify-center gap-2 rounded-lg border text-sm font-semibold " +
                        (plans.includes(plan)
                          ? "border-[#B58A2A] bg-[#FBF4E6] text-[#102B4D]"
                          : "border-slate-200 text-slate-600")
                      }>
                      {plans.includes(plan) && <Check size={16} />}
                      {plan}
                    </button>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {plans.map(plan => {
                    const key = plan === "Hourly"
                      ? "hourlyRate" : "dailyRate";
                    const amount = Number(details[key] || 0);

                    return (
                      <label key={plan} className="space-y-2">
                        <span className="text-sm font-medium">
                          {plan} Rate (PKR) *
                        </span>
                        <input type="number" min="0"
                          className={inputStyle}
                          value={get(key)}
                          onChange={e => {
                            const number = Number(e.target.value);
                            onChange(previous => ({
                              ...previous,
                              price: number > 0 ? number : previous.price,
                              propertyDetails: {
                                ...previous.propertyDetails,
                                [key]: number
                              }
                            }));
                          }}
                          placeholder="Enter rental rate"
                        />

                        {amount > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-green-700">
                              {priceShort(amount)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {priceWords(amount)}
                            </p>
                          </div>
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">

                <label className="space-y-2">
                  <span className="text-sm font-medium">
                    Price (PKR) *
                  </span>
                  <input type="number" min="0"
                    className={inputStyle}
                    value={values.price || ""}
                    onChange={e =>
                      onChange(previous => ({
                        ...previous,
                        price: Number(e.target.value)
                      }))
                    }
                    placeholder="Enter property price"
                  />

                  {values.price > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-green-700">
                        {priceShort(values.price)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {priceWords(values.price)}
                      </p>
                    </div>
                  )}
                </label>

                <div className="grid grid-cols-[1fr_110px] gap-3">
                  <label className="space-y-2">
                    <span className="text-sm font-medium">
                      {isPlot ? "Plot / Land Size" : "Property Size"} *
                    </span>
                    <input type="number" min="0"
                      className={inputStyle}
                      value={values.size || ""}
                      onChange={e =>
                        onChange(previous => ({
                          ...previous,
                          size: Number(e.target.value)
                        }))
                      }
                      placeholder="Area"
                    />
                  </label>

                  <SelectField
                    label="Unit"
                    value={values.sizeUnit || "Marla"}
                    choices={["Marla", "Kanal", "Square Feet"]}
                    onChange={value =>
                      onChange(previous => ({
                        ...previous,
                        sizeUnit: value as CreatePropertyValues["sizeUnit"]
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </Panel>

          <Panel title={
            isRoom ? "Room Information" :
            isPlot ? "Plot / Land Specifications" :
            category === "Commercial" ? "Commercial Specifications" :
            "Property Specifications"
          }>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map(name => (
                <SelectField key={name}
                  label={name === "Parking"
                    ? "Car Parking Capacity" : name}
                  value={get(name)}
                  choices={options[name] || []}
                  optional={["Floors", "Floor Level", "Parking"].includes(name)}
                  onChange={value => updateSpecification(name, value)}
                />
              ))}
            </div>
          </Panel>

          {!isPlot && (
            <Panel title="Condition & Build Details">
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  label="Condition"
                  optional
                  value={get("condition")}
                  choices={[
                    "Brand New", "Like New", "Excellent",
                    "Good", "Fair", "Needs Renovation"
                  ]}
                  onChange={value => update("condition", value)}
                />

                <label className="block space-y-2">
                  <span className="text-[13px] font-semibold text-[#33465F]">
                    Construction / Completion Date
                    <span className="font-normal text-slate-400">
                      {" "}— optional
                    </span>
                  </span>

                  <input
                    type="date"
                    className={`${inputStyle} cursor-pointer`}
                    value={
                      /^\d{4}-\d{2}-\d{2}$/.test(get("buildDate"))
                        ? get("buildDate")
                        : ""
                    }
                    max={new Date().toLocaleDateString("en-CA")}
                    onChange={event => {
                      const date = event.target.value;

                      onChange(previous => ({
                        ...previous,
                        propertyDetails: {
                          ...previous.propertyDetails,
                          buildDate: date,
                          yearBuilt: date ? date.slice(0, 4) : ""
                        }
                      }));
                    }}
                  />

                  <p className="text-xs text-slate-500">
                    Select the date the property was completed,
                    if known.
                  </p>
                </label>
              </div>
            </Panel>
          )}

          {subtype !== "Plot File" && <Panel title="Features & Amenities">
            <p className="mb-4 text-sm text-slate-500">
              Select only facilities available at this property.
            </p>

            {selectedAmenities.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {selectedAmenities.map(name => (
                  <span key={name}
                    className="rounded-lg border border-[#EDE2C8] bg-[#FBF4E6] px-3 py-2 text-xs font-medium text-[#102B4D]">
                    {name}
                  </span>
                ))}
              </div>
            )}

            <button type="button" onClick={openAmenities}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#DCE3ED] bg-white px-5 text-sm font-semibold text-[#102B4D] transition-colors hover:border-[#B58A2A] hover:bg-[#FBF4E6]">
              <Plus size={17} />
              Add Amenities
            </button>
          </Panel>}

          {isSale && installmentEligibleSubtypes.has(subtype) && (
            <Panel title="Installment Options">
              <label className="flex items-center justify-between gap-4">
                <span className="text-sm text-slate-700">
                  Available on Installments
                </span>

                <input type="checkbox"
                  checked={details.installments === true}
                  onChange={e =>
                    update("installments", e.target.checked)
                  }
                  className="h-5 w-5 accent-[#B58A2A]"
                />
              </label>
            </Panel>
          )}
        </>
      )}

      {modalOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}>

          <div role="dialog" aria-modal="true"
            aria-label="Features and Amenities"
            className="flex h-[min(85vh,680px)] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b p-4 sm:p-5">
              <div>
                <h3 className="text-xl font-bold text-[#102B4D]">
                  Features & Amenities
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Select amenities relevant to {subtype}.
                </p>
              </div>

              <button type="button"
                aria-label="Close amenities"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 hover:bg-slate-100">
                <X size={22} />
              </button>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto sm:grid-cols-[180px_1fr]">

              <nav className="flex gap-2 overflow-x-auto bg-slate-50 p-3 sm:flex-col">
                {groups.map(group => (
                  <button key={group} type="button"
                    onClick={() => setActiveGroup(group)}
                    className={
                      "shrink-0 rounded-lg px-4 py-3 text-left text-sm " +
                      (activeGroup === group
                        ? "bg-[#FBF4E6] font-semibold text-[#102B4D]"
                        : "text-slate-600 hover:bg-slate-100")
                    }>
                    {group}
                  </button>
                ))}
              </nav>

              <div className="grid content-start gap-4 p-5 sm:grid-cols-2">
                {(amenities[activeGroup] || []).filter(item => !excludedBySubtype[subtype]?.includes(item)).map(item => (
                  <label key={item}
                    className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                    <input type="checkbox"
                      checked={pending.includes(item)}
                      onChange={() =>
                        setPending(previous =>
                          previous.includes(item)
                            ? previous.filter(value => value !== item)
                            : [...previous, item]
                        )
                      }
                      className="h-4 w-4 accent-[#B58A2A]"
                    />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t p-4">
              <button type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm">
                Cancel
              </button>

              <button type="button"
                onClick={() => {
                  onChange(previous => ({
                    ...previous,
                    propertyDetails: {
                      ...previous.propertyDetails,
                      amenities: [...new Set(pending)],
                      selectionKey
                    }
                  }));
                  setModalOpen(false);
                }}
                className="rounded-lg bg-[#102B4D] px-5 py-2.5 text-sm font-semibold text-white">
                Add Amenities ({pending.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}






