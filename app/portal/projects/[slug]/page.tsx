import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPublicProject } from "@/lib/firebase/public-project-server"
import FirebaseProjectDetailClient from "./FirebaseProjectDetailClient"

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>
}

function clean(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ")
    : ""
}

function shorten(value: string, max: number): string {
  if (value.length <= max) return value
  return value.slice(0, max - 3).trimEnd() + "..."
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params

  let project = null

  try {
    project = await getPublicProject(slug)
  } catch (error) {
    console.error("Project SEO lookup failed:", error)
  }

  if (!project) {
    return {
      title: "Project Not Available - Plot Visitor",
      description: "This project is not currently available.",
      robots: { index: false, follow: false },
    }
  }

  const data = project.data
  const name = clean(data.title) || "Real Estate Project"
  const city = clean(data.city)
  const area = clean(data.area)
  const type = clean(data.type).toLowerCase() === "commercial"
    ? "Commercial"
    : "Residential"

  const location = [area, city].filter(Boolean).join(", ")

  const title = shorten(
    `${name} - ${type} Project${city ? ` In ${city}` : ""} - Plot Visitor`,
    90
  )

  const generatedDescription =
    `Explore ${name}, a ${type.toLowerCase()} real estate project` +
    `${location ? ` in ${location}` : " in Pakistan"}. ` +
    "View location, project features, images and details on Plot Visitor."

  const description = shorten(
    clean(data.description) || generatedDescription,
    160
  )

  const canonical =
    `https://plotvisitor.com/portal/projects/${encodeURIComponent(slug)}`

  const image = clean(data.imageUrl)
  const images = /^https?:\/\//i.test(image)
    ? [image]
    : undefined

  return {
    title,
    description,
    keywords: [
      name,
      `${type} projects in Pakistan`,
      ...(city ? [`${type} projects in ${city}`] : []),
      ...(location ? [`Real estate projects in ${location}`] : []),
      "Real estate projects in Pakistan",
      "Plot Visitor",
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "Plot Visitor",
      title,
      description,
      url: canonical,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images ? { images } : {}),
    },
  }
}

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { slug } = await params

  let initialProject = null

  try {
    initialProject = await getPublicProject(slug)
  } catch (error) {
    console.error("Project server preload failed:", error)
    throw error
  }

  if (!initialProject) {
    notFound()
  }


  return (
    <FirebaseProjectDetailClient
      key={slug}
      projectId={slug}
      initialProject={initialProject}
    />
  )
}
