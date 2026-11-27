"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

import { logOut } from "@/lib/firebase/auth"
import { SidebarMenuButton } from "@/components/ui/sidebar"

const LogoutButton = () => {
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await logOut()
      router.replace("/auth")
    } catch (error) {
      console.error("Failed to log out:", error)
    }
  }

  return (
    <SidebarMenuButton
      onClick={handleLogout}
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
    >
      <LogOut />
      Log Out
    </SidebarMenuButton>
  )
}

export default LogoutButton