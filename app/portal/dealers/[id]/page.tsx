import type { Metadata } from "next"
import { getApps, initializeApp } from "firebase/app"
import { doc, getDoc, getFirestore } from "firebase/firestore/lite"
import DealerDetailClient from "./DealerDetailClient"

interface Props {
  params: Promise<{ id: string }>
}

function clean(value: unknown): string {
  return typeof value === "string"
    ? value.trim().replace(/\s+/g, " ")
    : ""
}

async function getPublicDealer(id: string) {
  if (!id || id.includes("/")) return null

  const name = "pv-public-dealer-seo"
  const existing = getApps().find(app => app.name === name)

  const app = existing ?? initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  }, name)

  const snapshot = await getDoc(
    doc(getFirestore(app), "publicDealers", id)
  )

  if (!snapshot.exists()) return null

  const data = snapshot.data()
  const role = clean(data.role).toLowerCase()
  const business = clean(data.realEstateName)

  const isDealer =
    ["dealer", "agent", "agency"].includes(role) ||
    business.length > 0

  if (
    !isDealer ||
    clean(data.accountStatus).toLowerCase() === "inactive"
  ) {
    return null
  }

  return {
    name: business || clean(data.fullName) || "Dealer",
    city: clean(data.city),
    role,
    image: clean(data.realEstateLogo || data.profileImage),
  }
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { id } = await params
  const dealer = await getPublicDealer(id)

  if (!dealer) {
    return {
      title: "Dealer Profile Not Available - Plot Visitor",
      description: "This dealer profile is not available.",
      alternates: { canonical: null },
      robots: { index: false, follow: false },
    }
  }

  const category =
    dealer.role === "agent"
      ? "Real Estate Agent"
      : "Real Estate Dealer"

  const area = dealer.city || "Pakistan"
  const title =
    `${dealer.name} - ${category} in ${area} | Plot Visitor`

  const description =
    `Explore ${dealer.name}, a property professional in ${area} ` +
    `on Plot Visitor. View dealer information, property listings ` +
    `and contact details.`

  const canonical =
    `https://plotvisitor.com/portal/dealers/${encodeURIComponent(id)}`

  const image =
    /^https?:\/\//i.test(dealer.image)
      ? [dealer.image]
      : undefined

  return {
    title,
    description,
    keywords: [
      dealer.name,
      `${dealer.name} real estate`,
      `Real estate agents in ${area}`,
      `Property dealers in ${area}`,
      "Real estate agents in Pakistan",
      "Property dealers in Pakistan",
      "Plot Visitor",
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "profile",
      siteName: "Plot Visitor",
      title,
      description,
      url: canonical,
      ...(image ? { images: image } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(image ? { images: image } : {}),
    },
  }
}

export default async function DealerDetailPage({
  params,
}: Props) {
  const { id } = await params

  return <DealerDetailClient dealerId={id} />
}
