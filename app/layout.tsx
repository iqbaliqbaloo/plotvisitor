import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"
import { TooltipProvider } from "@/components/ui/tooltip"

import "./globals.css"
// import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import SiteChrome from "@/components/shared/SiteChrome"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "PlotVisitor | Verified Plots & Property Listings in Pakistan",
  description:
    "Browse verified plots, homes, and commercial properties from trusted dealers across Pakistan. Transparent pricing, direct chat with sellers, and easy site visit scheduling.",
  openGraph: {
    title: "PlotVisitor | Verified Plots & Property Listings in Pakistan",
    description:
      "Browse verified plots, homes, and commercial properties from trusted dealers across Pakistan.",
    url: "https://plotvisitor.com",
    siteName: "PlotVisitor",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body suppressHydrationWarning>
          <TooltipProvider>
            <SiteChrome>{children}</SiteChrome>
          </TooltipProvider>
      </body>
    </html>
  )
}
