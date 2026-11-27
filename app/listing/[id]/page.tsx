import { redirect } from "next/navigation"

type ListingRedirectPageProps = {
  params: Promise<{
    id: string
  }>
}

export default async function ListingRedirectPage({
  params,
}: ListingRedirectPageProps) {
  const { id } = await params
  const normalizedId = id.trim()

  if (!normalizedId) {
    redirect("/portal/properties")
  }

  redirect(
    `/portal/properties/${encodeURIComponent(normalizedId)}`,
  )
}
