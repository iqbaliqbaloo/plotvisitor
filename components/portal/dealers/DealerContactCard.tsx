"use client"

import { useState } from "react"
import Link from "next/link"

import type { Dealer } from "@/lib/data/dealers"
import { formatDisplayDate } from "@/lib/content-utils"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import ScheduleVisitDrawer from "@/components/portal/properties/ScheduleVisitDrawer"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

interface DealerContactCardProps {
  dealer: Dealer
  propertySlug: string
  propertyTitle: string
  propertyLocation: string
  propertyImage: string
}

const DealerContactCard = ({
  dealer,
  propertySlug,
  propertyTitle,
  propertyLocation,
  propertyImage,
}: DealerContactCardProps) => {
  const [open, setOpen] = useState(false)
  const [drawerKey, setDrawerKey] = useState(0)

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
      <Link
        href={`/portal/dealers/${dealer.id}`}
        className="flex items-center gap-3"
      >
        <Avatar size="lg">
          <AvatarFallback className="bg-primary/10 font-semibold text-primary">
            {getInitials(dealer.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{dealer.name}</span>
          <span className="text-sm text-muted-foreground">
            Member since: {formatDisplayDate(dealer.memberSince)}
          </span>
        </div>
      </Link>

      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setDrawerKey((key) => key + 1)
        }}
      >
        <SheetTrigger className={cn(buttonVariants(), "w-full")}>
          Visit
        </SheetTrigger>
        <SheetContent side="bottom" className="mx-auto max-w-3xl rounded-t-2xl">
          <ScheduleVisitDrawer
            key={drawerKey}
            dealerName={dealer.name}
            propertySlug={propertySlug}
            propertyTitle={propertyTitle}
            propertyLocation={propertyLocation}
            propertyImage={propertyImage}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default DealerContactCard
