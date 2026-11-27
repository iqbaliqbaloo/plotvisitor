"use client"

import ListingScrollTrigger from "@/components/shared/ListingScrollTrigger"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import {
  matchesProjectCity,
  matchesProjectPriceRange,
  matchesProjectType,
  type Project,
} from "@/lib/data/projects"

import {
  watchProjects,
} from "@/lib/firebase/projects"

import ProjectCard from "@/components/portal/projects/ProjectCard"
import ProjectFilters from "@/components/portal/projects/ProjectFilters"

const ProjectsClient =
  () => {
    const [
      city,
      setCity,
    ] =
      useState(
        "All Cities"
      )

    const [
      priceRange,
      setPriceRange,
    ] =
      useState(
        "All Prices"
      )

    const [
      type,
      setType,
    ] =
      useState(
        "All Types"
      )

    const [
      projects,
      setProjects,
    ] =
      useState<
        Project[]
      >([])

    const [
      loading,
      setLoading,
    ] =
      useState(
        true
      )

    useEffect(() => {
      return watchProjects(
        (
          liveProjects
        ) => {
          setProjects(
            liveProjects
          )

          setLoading(
            false
          )
        },

        (
          error
        ) => {
          console.error(
            "Unable to load projects:",
            error
          )

          setLoading(
            false
          )
        }
      )
    }, [])

    const [visibleCount, setVisibleCount] = useState(12)

    useEffect(() => {
      setVisibleCount(12)
    }, [city, priceRange, type])

    const visibleProjects =
      useMemo(
        () =>
          projects.filter(
            (
              project
            ) =>
              matchesProjectCity(
                project,
                city
              ) &&
              matchesProjectPriceRange(
                project,
                priceRange
              ) &&
              matchesProjectType(
                project,
                type
              )
          ),

        [
          projects,
          city,
          priceRange,
          type,
        ]
      )

    return (
      <div className="flex w-full flex-col gap-4">
        <ProjectFilters
          projects={
            projects
          }
          city={
            city
          }
          onCityChange={
            setCity
          }
          priceRange={
            priceRange
          }
          onPriceRangeChange={
            setPriceRange
          }
          type={
            type
          }
          onTypeChange={
            setType
          }
        />

        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Loading projects...
          </p>
        ) : visibleProjects.length >
          0 ? (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            {visibleProjects.slice(0, visibleCount).map(
              (
                project
              ) => (
                <ProjectCard
                  key={
                    project.slug
                  }
                  project={
                    project
                  }
                />
              )
            )}
            <ListingScrollTrigger
              hasMore={visibleCount < visibleProjects.length}
              onLoadMore={() => setVisibleCount(count => count + 12)}
            />
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No projects match these filters
          </p>
        )}
      </div>
    )
  }

export default ProjectsClient