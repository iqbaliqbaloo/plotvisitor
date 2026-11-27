"use client"
import type { ComponentType } from "react"
import Link from "next/link"
import {
  MessageCircle,
  MessagesSquare,
  Phone,
} from "lucide-react"

import { addPropertyInquiry } from "@/lib/firebase/inquiries"
import type { PropertyInquiryAction } from "@/lib/firebase/inquiries"
import WhatsappIcon from "@/components/shared/WhatsappIcon"

interface PropertyContactBarProps {
  phone: string
  propertySlug: string
}

const PropertyContactBar = ({
  phone,
  propertySlug,
}: PropertyContactBarProps) => {
  const digits = phone.replace(/[^\d+]/g, "")

  const actions: {
  label: PropertyInquiryAction
  href: string
  icon: ComponentType<{ className?: string }>
  external: boolean
}[] = [
    {
      label: "Call",
      href: `tel:${digits}`,
      icon: Phone,
      external: false,
    },
    {
      label: "SMS",
      href: `sms:${digits}`,
      icon: MessageCircle,
      external: false,
    },
    {
      label: "Chat",
      href: "/portal/chats",
      icon: MessagesSquare,
      external: false,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/${digits.replace("+", "")}`,
      icon: WhatsappIcon,
      external: true,
    },
  ]

  const handleInquiry = async (
    action: PropertyInquiryAction
  ) => {
    try {
      await addPropertyInquiry(propertySlug, action)
    } catch (error) {
      console.error(
        "PropertyContactBar: failed to persist inquiry",
        error
      )
    }
  }

  return (
    <div className="sticky bottom-0 z-10 flex w-full items-center justify-around gap-2 rounded-xl border border-border bg-card p-3">
      {actions.map((action) => {
        const Icon = action.icon

        return (
          <Link
            key={action.label}
            href={action.href}
            target={action.external ? "_blank" : undefined}
            rel={
              action.external
                ? "noopener noreferrer"
                : undefined
            }
            onClick={() => {
              void handleInquiry(action.label)
            }}
            className="flex flex-col items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-primary"
          >
            <Icon className="size-5" />
            {action.label}
          </Link>
        )
      })}
    </div>
  )
}

export default PropertyContactBar