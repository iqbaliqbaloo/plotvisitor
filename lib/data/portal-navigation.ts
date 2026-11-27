import type {
  LucideIcon,
} from "lucide-react"

import {
  Bell,
  Bot,
  CalendarCheck,
  CreditCard,
  Flag,
  Heart,
  History,
  LifeBuoy,
  ListChecks,
  MessageCircleQuestion,
  MessageSquare,
  Star,
  Clock,
  Building2,
  Layers,
  User,
  UserCog,
  Users,
  Home,
  Search,
  PlusCircle,
} from "lucide-react"

export interface NavLeaf {
  label: string
  href: string
  icon: LucideIcon
}

export interface NavItem
  extends NavLeaf {
  items?: NavLeaf[]
}

export const mainNav:
  NavItem[] = [
    {
      label: "Properties",
      href:
        "/portal/properties",
      icon: Building2,

      items: [
        {
          label:
            "Overview",
          href:
            "/portal/properties",
          icon: Home,
        },

        {
          label:
            "Search",
          href:
            "/portal/properties/search",
          icon: Search,
        },

        {
          label:
            "Featured",
          href:
            "/portal/properties/featured",
          icon: Star,
        },

        {
          label:
            "Latest",
          href:
            "/portal/properties/latest",
          icon: Clock,
        },
      ],
    },

    {
      label: "Projects",
      href:
        "/portal/projects",
      icon: Layers,
    },

    {
      label: "Dealers",
      href:
        "/portal/dealers",
      icon: Users,
    },

    {
      label: "Chats",
      href:
        "/portal/chats",
      icon:
        MessageSquare,
    },

    {
      label:
        "AI Assistant",
      href:
        "/portal/ai-assistant",
      icon: Bot,
    },

    {
      label:
        "Notifications",
      href:
        "/portal/notifications",
      icon: Bell,
    },

    {
      label: "Account",
      href:
        "/portal/account",
      icon: User,

      items: [
        {
          label:
            "Overview",
          href:
            "/portal/account",
          icon: User,
        },

        {
          label:
            "Profile",
          href:
            "/portal/account/profile",
          icon: UserCog,
        },

        {
          label:
            "My Listings",
          href:
            "/portal/account/my-listings",
          icon:
            ListChecks,
        },

        {
          label:
            "Add Property",
          href:
            "/portal/account/my-listings/add",
          icon:
            PlusCircle,
        },
        {
          label: "Add Short Stay",
          href: "/stays/host/new/smart",
          icon: PlusCircle,
        },

        {
          label:
            "Saved",
          href:
            "/portal/account/saved",
          icon: Heart,
        },

        {
          label:
            "Visit Requests",
          href:
            "/portal/account/visit-requests",
          icon:
            CalendarCheck,
        },

        {
          label:
            "Inquiries",
          href:
            "/portal/account/inquiries",
          icon:
            MessageCircleQuestion,
        },

        {
          label:
            "My Complaints",
          href:
            "/portal/account/complaints",
          icon: Flag,
        },

        {
          label:
            "Support",
          href:
            "/portal/account/support",
          icon:
            LifeBuoy,
        },

        

        {
          label:
            "Recently Viewed",
          href:
            "/portal/account/recently-viewd",
          icon:
            History,
        },
      ],
    },
  ]