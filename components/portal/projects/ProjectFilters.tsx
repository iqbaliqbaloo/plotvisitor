"use client"

import {
  useMemo,
} from "react"

import {
  projectPriceRanges,
  type Project,
} from "@/lib/data/projects"

import FilterDropdown from "@/components/shared/FilterDropdown"

interface ProjectFiltersProps {
  projects: Project[]

  city: string

  onCityChange: (
    value: string
  ) => void

  priceRange: string

  onPriceRangeChange: (
    value: string
  ) => void

  type: string

  onTypeChange: (
    value: string
  ) => void
}

const ProjectFilters = ({
  projects,
  city,
  onCityChange,
  priceRange,
  onPriceRangeChange,
  type,
  onTypeChange,
}: ProjectFiltersProps) => {
  const projectCities =
    useMemo(
      () => [
        "All Cities",

        ...Array.from(
          new Set(
            projects
              .map(
                (
                  project
                ) =>
                  project.city
              )
              .filter(
                Boolean
              )
          )
        ).sort(),
      ],

      [
        projects,
      ]
    )

  const projectTypes =
    useMemo(
      () => [
        "All Types",

        ...Array.from(
          new Set(
            projects.map(
              (
                project
              ) =>
                project.type
            )
          )
        ).sort(),
      ],

      [
        projects,
      ]
    )

  return (
    <div className="flex w-full gap-2 overflow-x-auto">
      <FilterDropdown
        options={
          projectCities
        }
        value={
          city
        }
        onChange={
          onCityChange
        }
        ariaLabel="Filter by city"
      />

      <FilterDropdown
        options={[
          ...projectPriceRanges,
        ]}
        value={
          priceRange
        }
        onChange={
          onPriceRangeChange
        }
        ariaLabel="Filter by price"
      />

      <FilterDropdown
        options={
          projectTypes
        }
        value={
          type
        }
        onChange={
          onTypeChange
        }
        ariaLabel="Filter by type"
      />
    </div>
  )
}

export default ProjectFilters