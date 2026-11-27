import type { Dealer } from "@/lib/data/dealers"
import type { ChatMessage } from "@/lib/data/chats"
import { formatMessageTime } from "@/lib/chat-utils"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

interface ConversationListItemProps {
  dealer: Dealer
  lastMessage?: ChatMessage
  active: boolean
  onClick: () => void
}

const ConversationListItem = ({
  dealer,
  lastMessage,
  active,
  onClick,
}: ConversationListItemProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-muted",
        active && "bg-muted"
      )}
    >
      <Avatar className="size-12 shrink-0 overflow-hidden">
        <AvatarImage
          src={dealer.image}
          alt={dealer.name}
          className="object-cover"
        />
        <AvatarFallback className="bg-primary/10 font-semibold text-primary">
          {getInitials(dealer.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-1 flex-col gap-0.5 overflow-hidden">
        <span className="text-sm font-semibold text-foreground">
          {dealer.name}
        </span>
        <span className="line-clamp-1 text-xs text-muted-foreground">
          {lastMessage ? lastMessage.text : "No messages yet"}
        </span>
      </div>
      {lastMessage && (
        <span className="shrink-0 self-start text-xs text-muted-foreground">
          {formatMessageTime(lastMessage.sentAt)}
        </span>
      )}
    </button>
  )
}

export default ConversationListItem
