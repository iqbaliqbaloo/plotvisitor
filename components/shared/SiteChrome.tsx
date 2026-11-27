"use client"

import { useEffect, type ReactNode } from "react"
import { usePathname } from "next/navigation"

import FloatingActions from "@/components/shared/FloatingActions"
import Navbar from "@/components/shared/Navbar"
import Footer from "@/components/shared/Footer"
import { recordNavigation } from "@/lib/navigation-history"

const SiteChrome = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname()

  useEffect(() => {
    recordNavigation()
  }, [pathname])

  const isPortalRoute = pathname === "/portal" || pathname.startsWith("/portal/")

  if (isPortalRoute) {
    return <>{children}<FloatingActions /></>
  }

  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <FloatingActions />
    </>
  )
}

export default SiteChrome
