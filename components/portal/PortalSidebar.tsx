"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"

import Logo from "@/components/shared/Logo"
import LogoutButton from "@/components/portal/LogoutButton"
import { useNotifications } from "@/components/portal/notifications/NotificationsProvider"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  mainNav,
  NavItem,
  NavLeaf,
} from "@/lib/data/portal-navigation"

function isPrefixActive(pathname: string, href: string) {
  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  )
}

function NavLink({
  item,
  pathname,
  unreadCount,
}: {
  item: NavLeaf
  pathname: string
  unreadCount: number
}) {
  const Icon = item.icon
  const { isMobile, setOpenMobile } = useSidebar()

  const isNotifications =
    item.href === "/portal/notifications"

  return (
    <SidebarMenuItem className="overflow-visible">
      <SidebarMenuButton
        render={
          <Link
            href={item.href}
            onClick={() => {
              if (isMobile) setOpenMobile(false)
            }}
          />
        }
        isActive={isPrefixActive(pathname, item.href)}
        className="overflow-visible"
      >
        <div className="relative shrink-0 overflow-visible">
          <Icon />

          {isNotifications && unreadCount > 0 && (
            <span className="absolute -right-2.5 -top-2.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white shadow-sm">
              {unreadCount > 99
                ? "99+"
                : unreadCount}
            </span>
          )}
        </div>

        <span>{item.label}</span>

        {isNotifications && unreadCount > 0 && (
          <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white group-data-[collapsible=icon]:hidden">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function NavGroup({
  item,
  pathname,
}: {
  item: NavItem
  pathname: string
}) {
  const Icon = item.icon
  const { isMobile, setOpenMobile } = useSidebar()
  const items = item.items ?? []

  const isGroupActive = isPrefixActive(
    pathname,
    item.href
  )

  // User can manually open an inactive group.
  // An active route keeps its own group open automatically.
  const [manuallyOpen, setManuallyOpen] =
    React.useState(false)

  const open = isGroupActive || manuallyOpen

  return (
    <SidebarMenuItem>
      <Collapsible
        open={open}
        onOpenChange={setManuallyOpen}
      >
        <CollapsibleTrigger
          render={
            <SidebarMenuButton
              className="group"
              isActive={isGroupActive}
            />
          }
        >
          <Icon />

          <span className="font-medium">
            {item.label}
          </span>

          <ChevronRight className="ml-auto size-4 shrink-0 transition-transform group-data-panel-open:rotate-90" />
        </CollapsibleTrigger>

        <CollapsibleContent>
          <SidebarMenuSub>
            {items.map((subItem) => {
              const SubIcon = subItem.icon

              return (
                <SidebarMenuSubItem
                  key={subItem.href}
                >
                  <SidebarMenuSubButton
                    render={
                      <Link
                        href={subItem.href}
                        onClick={() => {
                          if (isMobile) setOpenMobile(false)
                        }}
                      />
                    }
                    isActive={
                      pathname === subItem.href
                    }
                  >
                    <SubIcon />

                    <span>
                      {subItem.label}
                    </span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              )
            })}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  )
}

const PortalSidebar = () => {
  const pathname = usePathname()

  const { unreadCount } =
    useNotifications()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarTrigger />

        <div className="flex items-center justify-center px-2 py-1">
          <Logo />
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-lg font-semibold text-primary">
            Menu
          </SidebarGroupLabel>

          <SidebarMenu>
            {mainNav.map((item) =>
              item.items ? (
                <NavGroup
                  key={item.href}
                  item={item}
                  pathname={pathname}
                />
              ) : (
                <NavLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  unreadCount={unreadCount}
                />
              )
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <LogoutButton />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

export default PortalSidebar
