import Link from "next/link"

import type { Dealer } from "@/lib/data/dealers"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

interface DealerAvatarLinkProps {
  dealer: Dealer
}

const DealerAvatarLink = ({ dealer }: DealerAvatarLinkProps) => {
  return (
    <Link
      href={`/portal/dealers/${dealer.id}`}
      className="group flex shrink-0 flex-col items-center gap-2 text-center"
    >
      <Avatar
        className="overflow-hidden ring-2 ring-transparent group-hover:ring-gold"
      >
        <AvatarImage
          src={dealer.image}
          alt={dealer.name}
          className="object-cover"
        />
        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
          {getInitials(dealer.name)}
        </AvatarFallback>
      </Avatar>
      <span className="line-clamp-2 text-xs font-medium text-foreground group-hover:text-gold">
        {dealer.name}
      </span>
    </Link>
  )
}

export default DealerAvatarLink
