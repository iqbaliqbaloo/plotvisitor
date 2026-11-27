"use client"

import { useState } from "react"
import type { ReactNode } from "react"

import {
  advancedListingTypes,
  advancedPropertyTypes,
  bathroomOptions,
  bedroomOptions,
  defaultAdvancedFilters,
  sortOptions,
  type AdvancedFilters,
} from "@/lib/data/properties"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { SheetTitle } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import PillMultiSelect from "@/components/portal/properties/PillMultiSelect"
import PillSingleSelect from "@/components/portal/properties/PillSingleSelect"
import PriceRangeSlider from "@/components/portal/properties/PriceRangeSlider"

function FilterSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}

interface AdvancedFiltersDrawerProps {
  applied: AdvancedFilters
  onApply: (filters: AdvancedFilters) => void
}

const AdvancedFiltersDrawer = ({
  applied,
  onApply,
}: AdvancedFiltersDrawerProps) => {
  const [draft, setDraft] = useState<AdvancedFilters>(applied)

  return (
    <div className="flex max-h-[85vh] flex-col">
      <div className="flex items-center justify-between border-b border-border p-4 pr-14">
        <SheetTitle className="text-lg font-bold">Advanced Filters</SheetTitle>
        <button
          type="button"
          onClick={() => setDraft(defaultAdvancedFilters)}
          className="text-sm font-semibold text-primary hover:underline"
        >
          Reset
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex flex-col gap-6">
          <FilterSection title="Sort by">
            <PillSingleSelect
              options={sortOptions}
              value={draft.sortBy}
              onChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  sortBy: value as AdvancedFilters["sortBy"],
                }))
              }
            />
          </FilterSection>

          <FilterSection title="Listing type">
            <PillSingleSelect
              options={advancedListingTypes}
              value={draft.listingType}
              onChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  listingType: value as AdvancedFilters["listingType"],
                }))
              }
            />
          </FilterSection>

          <FilterSection
            title="Property type"
            description="Leave empty for all types"
          >
            <PillMultiSelect
              options={advancedPropertyTypes}
              value={draft.propertyTypes}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, propertyTypes: value }))
              }
            />
          </FilterSection>

          <FilterSection title="Bedrooms (minimum)">
            <PillSingleSelect
              options={bedroomOptions}
              value={draft.minBedrooms}
              onChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  minBedrooms: value as AdvancedFilters["minBedrooms"],
                }))
              }
            />
          </FilterSection>

          <FilterSection title="Bathrooms (minimum)">
            <PillSingleSelect
              options={bathroomOptions}
              value={draft.minBathrooms}
              onChange={(value) =>
                setDraft((prev) => ({
                  ...prev,
                  minBathrooms: value as AdvancedFilters["minBathrooms"],
                }))
              }
            />
          </FilterSection>

          <FilterSection title="Condition" description="Leave empty for all conditions">
            <PillMultiSelect options={["New", "Used"]} value={draft.conditions} onChange={(value) => setDraft((prev) => ({ ...prev, conditions: value }))} />
          </FilterSection>

          <FilterSection title="Furnishing" description="Leave empty for all">
            <PillMultiSelect options={["Furnished", "Unfurnished"]} value={draft.furnishing} onChange={(value) => setDraft((prev) => ({ ...prev, furnishing: value }))} />
          </FilterSection>

          <FilterSection title="Price range (PKR)">
            <PriceRangeSlider
              value={draft.maxPriceCrore}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, maxPriceCrore: value }))
              }
            />
          </FilterSection>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              Featured listings only
            </span>
            <Switch
              checked={draft.featuredOnly}
              onCheckedChange={(checked) =>
                setDraft((prev) => ({ ...prev, featuredOnly: checked }))
              }
            />
          </div>
        </div>
      </div>

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={() => onApply(draft)}
          className={cn(buttonVariants(), "w-full")}
        >
          Apply filters
        </button>
      </div>
    </div>
  )
}

export default AdvancedFiltersDrawer
