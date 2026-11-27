import "server-only"

import { cache } from "react"
import { unstable_cache } from "next/cache"
import { getApps, initializeApp } from "firebase/app"
import { doc, getDoc, getFirestore } from "firebase/firestore/lite"

export interface PublicProjectData {
  id: string
  data: Record<string, unknown>
}

const appName = "plotvisitor-public-project-seo"

function getProjectDb() {
  const existing = getApps().find(app => app.name === appName)

  const app = existing ?? initializeApp(
    {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    },
    appName
  )

  return getFirestore(app)
}

export const getPublicProject = cache(unstable_cache(
  async (id: string): Promise<PublicProjectData | null> => {
    const projectId = id.trim()

    if (!projectId || projectId.includes("/")) {
      return null
    }

    const snapshot = await getDoc(
      doc(getProjectDb(), "cmsProjects", projectId)
    )

    if (!snapshot.exists()) {
      return null
    }

    const source = snapshot.data()

    const publicFields = [
      "title",
      "description",
      "type",
      "city",
      "area",
      "features",
      "imageUrl",
      "minimumPrice",
      "maximumPrice",
      "phoneNumber",
      "whatsAppNumber",
      "pdfUrl",
      "pdfName",
    ]

    const selected = Object.fromEntries(
      publicFields.map(key => [key, source[key] ?? null])
    )

    return {
      id: snapshot.id,
      data: JSON.parse(
        JSON.stringify(selected)
      ) as Record<string, unknown>,
    }
  },
  ["pv-public-project-cache-v1"],
  { revalidate: 60 }
))
