import type {
  Metadata,
} from "next"

import Link from "next/link"

import {
  Newspaper,
  NotebookPen,
} from "lucide-react"

import PortalAccessGate from "@/components/auth/PortalAccessGate"

import PortalSidebar from "@/components/portal/PortalSidebar"

import PortalHeader from "@/components/portal/PortalHeader"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

import NotificationsProvider from "@/components/portal/notifications/NotificationsProvider"

export const metadata: Metadata = {
  title:
    "Portal | PlotVisitor",
}

export default function PortalLayout({
  children,
}: {
  children:
    React.ReactNode
}) {
  return (
    <PortalAccessGate>
      <SidebarProvider>
        <NotificationsProvider>

          <PortalSidebar />

          <SidebarInset className="min-w-0 overflow-x-hidden">

            <header className="sticky top-0 z-50 flex h-14 min-w-0 shrink-0 items-center gap-2 overflow-hidden border-b border-border bg-secondary px-4">

              <SidebarTrigger
                className="shrink-0 md:hidden"
                aria-label="Open navigation menu"
              />

              <PortalHeader />

              <div className="flex min-w-0 flex-1 items-center justify-end gap-2">

                <Link
                  href="/content/news"
                  className="flex shrink-0 items-center gap-1 rounded-full bg-foreground/20 px-3 py-2 text-sm font-semibold"
                >
                  <Newspaper className="size-4" />

                  News
                </Link>

                <Link
                  href="/content/blogs"
                  className="flex shrink-0 items-center gap-1 rounded-full bg-foreground/20 px-3 py-2 text-sm font-semibold"
                >
                  <NotebookPen className="size-4" />

                  Blogs
                </Link>

              </div>

            </header>

            <div className="flex min-w-0 max-w-full flex-1 flex-col gap-4 overflow-x-hidden p-3 sm:p-4 lg:p-6">

              {children}

            </div>

          
</SidebarInset>

        </NotificationsProvider>
      </SidebarProvider>
    </PortalAccessGate>
  )
}


