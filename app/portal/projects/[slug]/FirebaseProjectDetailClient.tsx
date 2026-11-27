"use client"

import {
  useEffect,
  useState,
} from "react"

import Link from "next/link"

import {
  Map,
  MapPin,
} from "lucide-react"

import type {
  Project,
} from "@/lib/data/projects"

import { getProjectById, mapCmsProject } from "@/lib/firebase/projects"

import {
  formatPriceRangeLacs,
} from "@/lib/property-utils"

import {
  cn,
} from "@/lib/utils"

import {
  Badge,
} from "@/components/ui/badge"

import {
  buttonVariants,
} from "@/components/ui/button"

import BackButton from "@/components/shared/BackButton"

import PropertyDescription from "@/components/portal/properties/PropertyDescription"

import PropertyImageCarousel from "@/components/portal/properties/PropertyImageCarousel"

import ProjectContactBar from "@/components/portal/projects/ProjectContactBar"

import ProjectDetailsList from "@/components/portal/projects/ProjectDetailsList"

import ProjectFeatures from "@/components/portal/projects/ProjectFeatures"

import SaveShareButtons from "@/components/portal/SaveShareButtons"

interface Props {
  projectId: string
  initialProject?: {
    id: string
    data: Record<string, unknown>
  } | null
}

const FirebaseProjectDetailClient = ({
  projectId,
  initialProject,
}: Props) => {
  const [
    project,
    setProject,
  ] =
    useState<Project | null>(
    initialProject
      ? mapCmsProject(initialProject.id, initialProject.data)
      : null
  )

  const [
    loading,
    setLoading,
  ] =
    useState(!initialProject)

  useEffect(() => {
    if (initialProject) {
      return
    }

    void (async () => {
      try {
        const result =
          await getProjectById(
            projectId
          )

        setProject(
          result
        )
      } catch (
        error
      ) {
        console.error(
          "Unable to load project:",
          error
        )
      } finally {
        setLoading(
          false
        )
      }
    })()
  }, [projectId, initialProject])

  if (
    loading
  ) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading project...
      </p>
    )
  }

  if (
    !project
  ) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Project not found.
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center justify-between">
        <BackButton fallbackHref="/portal/projects" />

        <div className="flex items-center gap-2">
          <SaveShareButtons
            title={
              project.title
            }
            hideSaveButton={
              true
            }
          />

          {project.brochureUrl && (
            <Link
              href={
                project.brochureUrl
              }
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({
                  variant:
                    "outline",
                }),

                "gap-1.5 rounded-full"
              )}
            >
              <Map className="size-4" />

              View Map
            </Link>
          )}
        </div>
      </div>

      <PropertyImageCarousel
        images={
          project.images
        }
      />

      <div className="flex flex-col gap-2">
        <span className="text-2xl font-bold text-foreground">
          {formatPriceRangeLacs(
            project.priceMinLacs,
            project.priceMaxLacs
          )}
        </span>

        <h1 className="text-lg font-semibold text-foreground">
          {project.title}
        </h1>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />

          {project.location}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">
          {project.type}
        </Badge>
      </div>

      <PropertyDescription
        description={
          project.overview
        }
        title="Overview"
      />

      <ProjectDetailsList
        project={
          project
        }
      />

      <ProjectFeatures
        features={
          project.features
        }
      />

      <ProjectContactBar
        phone={
          project.contactPhone
        }
        projectTitle={
          project.title
        }
      />
    </div>
  )
}

export default FirebaseProjectDetailClient