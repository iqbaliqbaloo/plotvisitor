import Link from "next/link"

import {
  BadgeCheck,
} from "lucide-react"

import type {
  Dealer,
} from "@/lib/data/dealers"

import {
  cn,
} from "@/lib/utils"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

import {
  Badge,
} from "@/components/ui/badge"

import {
  buttonVariants,
} from "@/components/ui/button"

function getInitials(
  name: string
) {
  return name
    .split(" ")
    .map(
      (part) =>
        part[0]
    )
    .join("")
    .slice(
      0,
      2
    )
    .toUpperCase()
}

function formatMemberSince(
  value: string
) {
  if (!value) {
    return ""
  }

  const date =
    new Date(
      value
    )

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return ""
  }

  return date.toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  )
}

interface DealerCardProps {
  dealer: Dealer
}

const DealerCard = ({
  dealer,
}: DealerCardProps) => {
  const memberSince =
    formatMemberSince(
      dealer.memberSince
    )

  const isVerified =
    dealer.verificationStatus
      ?.trim()
      .toLowerCase() ===
      "verified" ||
    dealer.verificationStatus
      ?.trim()
      .toLowerCase() ===
      "approved"

  return (
    <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-border bg-card p-6 text-center shadow-md">
      <Avatar className="overflow-hidden ring-2 ring-transparent">
        {dealer.image && (
          <AvatarImage
            src={
              dealer.image
            }
            alt={
              dealer.name
            }
            className="object-cover"
          />
        )}

        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
          {getInitials(
            dealer.name
          )}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-1.5">
          <h3 className="text-base font-bold text-foreground">
            {
              dealer.name
            }
          </h3>

          {isVerified && (
            <BadgeCheck className="size-4 text-blue-600" />
          )}
        </div>

        {dealer.email && (
          <p className="text-sm text-muted-foreground">
            {
              dealer.email
            }
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {dealer.isPremium && (
          <Badge className="bg-gold text-primary">
            Premium Dealer
          </Badge>
        )}
      </div>

      {memberSince && (
        <p className="text-xs text-muted-foreground">
          Member since{" "}
          {
            memberSince
          }
        </p>
      )}

      <Link
        href={`/portal/dealers/${dealer.id}`}
        className={cn(
          buttonVariants({
            variant:
              "outline",
          }),

          "w-full"
        )}
      >
        View Profile
      </Link>
    </div>
  )
}

export default DealerCard