import { ArrowLeft } from "lucide-react"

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

interface ChatConversationHeaderProps {
  dealer: Dealer
  onBack?: () => void
}

const ChatConversationHeader = ({
  dealer,
  onBack,
}: ChatConversationHeaderProps) => {
  return (
    <div className="flex items-center gap-3 border-b border-border p-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="flex items-center text-muted-foreground transition-colors hover:text-primary md:hidden"
        >
          <ArrowLeft className="size-5" />
        </button>
      )}
      <Avatar className="size-10 shrink-0 overflow-hidden">
        <AvatarImage
          src={dealer.image}
          alt={dealer.name}
          className="object-cover"
        />
        <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
          {getInitials(dealer.name)}
        </AvatarFallback>
      </Avatar>
      <span className="text-sm font-semibold text-foreground">
        {dealer.name}
      </span>
    </div>
  )
}

export default ChatConversationHeader
