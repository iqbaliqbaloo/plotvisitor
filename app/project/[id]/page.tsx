import { redirect } from "next/navigation"

type ProjectRedirectPageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function ProjectRedirectPage({
  params,
}: ProjectRedirectPageProps) {
  const { id } = await params
  const normalizedId = id.trim()

  if (!normalizedId) {
    redirect("/portal/projects")
  }

  redirect(
    `/portal/projects/${encodeURIComponent(normalizedId)}`,
  )
}
