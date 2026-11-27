"use client"
import { mainNav } from "@/lib/data/portal-navigation"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

const PortalHeader = () => {
  const [pageTitle, setPageTitle] = useState("")
  const pathname = usePathname()

  useEffect(() => {
    mainNav.forEach((item) => {
      if (item.items?.length) {
        const groupName = item.label
        const subItem = item.items.find((subItem) => subItem.href === pathname)
        if (subItem) {
          setPageTitle(groupName + " - " + subItem.label)
        }
      } else if (item.href === pathname) {
        setPageTitle(item.label)
      }
    })
  }, [pathname])

  return <span className="text-Primary text-lg font-semibold w-fit flex-1">{pageTitle}</span>
}

export default PortalHeader
