"use client"

import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import RequireAuth from "@/components/auth/RequireAuth"

export default function PortalAccessGate({
  children,
}: {
  children: ReactNode
}) {
  const pathname = usePathname()

  const publicRoute =
    /^\/portal\/(properties|projects|dealers)(?:\/|$)/.test(pathname)


if (publicRoute) {
    return <>{children}</>
  }

  return <RequireAuth>{children}</RequireAuth>
}

