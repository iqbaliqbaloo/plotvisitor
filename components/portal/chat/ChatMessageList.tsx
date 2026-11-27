"use client"

import { useEffect, useRef, type ReactNode } from "react"

import type { ChatMessage } from "@/lib/data/chats"
import ChatMessageBubble from "@/components/portal/chat/ChatMessageBubble"

interface ChatMessageListProps {
  messages: ChatMessage[]
  emptyState?: ReactNode
}

const ChatMessageList = ({ messages, emptyState }: ChatMessageListProps) => {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [messages.length])

  if (messages.length === 0 && emptyState) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground">
        {emptyState}
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
      {messages.map((message) => (
        <ChatMessageBubble key={message.id} message={message} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

export default ChatMessageList
