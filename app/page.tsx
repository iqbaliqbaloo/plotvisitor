import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Property In Pakistan | Buy, Sell And Rent - Plot Visitor",

  description:
    "Explore property in Pakistan with Plot Visitor. Buy, sell or rent houses, plots, apartments and commercial properties nationwide, including Lahore.",

  keywords: [
    "Property in Pakistan",
    "Buy property in Pakistan",
    "Sell property in Pakistan",
    "Property for rent in Pakistan",
    "Houses for sale in Pakistan",
    "Plots for sale in Pakistan",
    "Property in Lahore",
    "Houses for sale in Lahore",
    "Plots for sale in Lahore",
    "Property for rent in Lahore",
    "DHA Lahore property",
    "Bahria Town Lahore property",
  ],

  alternates: {
    canonical: "https://plotvisitor.com/",
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    url: "https://plotvisitor.com/",
    siteName: "Plot Visitor",
    title: "Property In Pakistan | Buy, Sell And Rent - Plot Visitor",
    description:
      "Explore property in Pakistan with Plot Visitor. Buy, sell or rent houses, plots, apartments and commercial properties nationwide, including Lahore.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Property In Pakistan | Buy, Sell And Rent - Plot Visitor",
    description:
      "Explore property in Pakistan with Plot Visitor. Buy, sell or rent houses, plots, apartments and commercial properties nationwide, including Lahore.",
  },
}
import Hero from "@/components/landing/Hero"
import MobileHomepage from "@/components/landing/MobileHomepage"
import QuickCategories from "@/components/landing/QuickCategories"
import PropertyTools from "@/components/landing/PropertyTools"
import PopularCities from "@/components/landing/PopularCities"
import FeaturedPropertiesShowcase from "@/components/landing/FeaturedPropertiesShowcase"
import ServerFeaturedProperties from "@/components/landing/ServerFeaturedProperties"
import { Suspense } from "react"
import NewsAndBlogs from "@/components/landing/NewsAndBlogs"
import ServerNewsAndBlogs from "@/components/landing/ServerNewsAndBlogs"
import WhyPlotVisitor from "@/components/landing/WhyPlotVisitor"
import HomeExperience from "@/components/landing/HomeExperience"


import {
  getHomepagePropertySummary,
  type HomepagePropertySummary,
} from "@/lib/firebase/homepage-properties-server"

// PV_PERMANENT_SPEED_P2

const HOMEPAGE_SUMMARY_WAIT_MS = 1200

let pendingHomepageSummary:
  Promise<HomepagePropertySummary> | undefined

async function getResponsiveHomepageSummary():
  Promise<HomepagePropertySummary | undefined> {

  if (!pendingHomepageSummary) {
    const request = getHomepagePropertySummary()

    pendingHomepageSummary = request

    const clear = () => {
      if (pendingHomepageSummary === request) {
        pendingHomepageSummary = undefined
      }
    }

    void request.then(clear, clear)
  }

  const request = pendingHomepageSummary

  let timer: ReturnType<typeof setTimeout> | undefined

  try {
    return await Promise.race([
      request,
      new Promise<undefined>(resolve => {
        timer = setTimeout(
          () => resolve(undefined),
          HOMEPAGE_SUMMARY_WAIT_MS
        )
      })
    ])
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer)
    }
  }
}

export default async function Page() {
  let summary: HomepagePropertySummary | undefined

  try {
    summary = await getResponsiveHomepageSummary()
  } catch (error) {
    console.warn("Homepage summary unavailable; using client fallback.", error)
  }
  return (
    <div className="pv-home-ui flex min-w-0 flex-col gap-5" data-pv-home-spacing="20">
      {/* PV_HOME_SPACING_20_V1 */}
      <MobileHomepage initialListings={summary?.mobileListings} initialLocations={summary?.locations} />
      <div className="pv-hero-entrance hidden md:block">
        <Hero initialLocations={summary?.locations} />
      </div>
      <div className="hidden md:block"><QuickCategories /></div>
      <div className="hidden md:block"><PropertyTools /></div>
      <PopularCities initialCities={summary?.cities} />
      <Suspense fallback={<FeaturedPropertiesShowcase />}><ServerFeaturedProperties /></Suspense>
      <Suspense fallback={<NewsAndBlogs />}><ServerNewsAndBlogs /></Suspense>
      <WhyPlotVisitor />
      <HomeExperience />


      
    </div>
  )
}




