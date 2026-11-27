"use client"

import {
  // IMAGE_UPLOAD_START
  useEffect,
  useRef,
  // IMAGE_UPLOAD_END
  useMemo,
  useState,
} from "react"
import { Search } from "lucide-react"

import {
  conversations,
  getConversationDealer,
  type ChatMessage,
} from "@/lib/data/chats"
import { cn } from "@/lib/utils"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import ChatComposer from "@/components/portal/chat/ChatComposer"
import ChatConversationHeader from "@/components/portal/chat/ChatConversationHeader"
import ChatMessageList from "@/components/portal/chat/ChatMessageList"
import ConversationListItem from "@/components/portal/chat/ConversationListItem"

/* PV_CHAT_DESIGN_PREVIEW_V2
 * Design-only conversations, not real user data.
 * No Firestore reads or writes.
 */

const previewConversations = [
  {
    id: "preview-chat-1",
    dealerId: "preview-agent",
    messages: [
      {
        id: "preview-message-1",
        sender: "other" as const,
        text: "Hello! Welcome to Plot Visitor.",
        sentAt: "2026-11-23T10:30:00",
      },
      {
        id: "preview-message-2",
        sender: "me" as const,
        text: "I am interested in a property in Lahore.",
        sentAt: "2026-11-23T10:35:00",
      },
      {
        id: "preview-message-3",
        sender: "other" as const,
        text: "Is the property still available?",
        sentAt: "2026-11-23T10:42:00",
      },
    ],
  },
  {
    id: "preview-chat-2",
    dealerId: "preview-buyer",
    messages: [
      {
        id: "preview-message-4",
        sender: "other" as const,
        text: "Can I schedule a property visit?",
        sentAt: "2026-11-22T14:20:00",
      },
      {
        id: "preview-message-5",
        sender: "me" as const,
        text: "Yes, please share your preferred time.",
        sentAt: "2026-11-22T14:25:00",
      },
    ],
  },
  {
    id: "preview-chat-3",
    dealerId: "preview-seller",
    messages: [
      {
        id: "preview-message-6",
        sender: "other" as const,
        text: "Thank you for your interest.",
        sentAt: "2026-11-21T11:15:00",
      },
    ],
  },
]

function getPreviewConversationDealer(
  conversation: { dealerId: string }
) {
  const actual = getConversationDealer(
    conversation as Parameters<typeof getConversationDealer>[0]
  )

  if (actual) return actual

  const names: Record<string, { name: string; city: string }> = {
    "preview-agent": { name: "Demo Agent", city: "Lahore" },
    "preview-buyer": { name: "Demo Buyer", city: "Islamabad" },
    "preview-seller": { name: "Demo Seller", city: "Karachi" },
  }

  const person = names[conversation.dealerId]
  if (!person) return undefined

  return {
    id: conversation.dealerId,
    name: person.name,
    city: person.city,
    phone: "",
    memberSince: "",
    isPremium: false,
    propertiesCount: 0,
    image: "",
    email: "",
  }
}
const ChatsClient = () => {
  const displayConversations =
    conversations.length > 0 ? conversations : previewConversations
  const [query, setQuery] = useState("")
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messagesByConversation, setMessagesByConversation] = useState<
    Record<string, ChatMessage[]>
  >(() =>
    Object.fromEntries(
      displayConversations.map((conversation) => [
        conversation.id,
        conversation.messages,
      ])
    )
  )

  // IMAGE_UPLOAD_START
  const imageUrlsRef = useRef<string[]>([])

  useEffect(() => {
    return () => {
      imageUrlsRef.current.forEach((imageUrl) => {
        URL.revokeObjectURL(imageUrl)
      })
    }
  }, [])
  // IMAGE_UPLOAD_END

  const filteredConversations = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) return displayConversations

    return displayConversations.filter((conversation) => {
      const dealer = getPreviewConversationDealer(conversation)
      return dealer?.name.toLowerCase().includes(trimmed)
    })
  }, [query])

  const activeConversation = displayConversations.find(
    (conversation) => conversation.id === activeId
  )
  const activeDealer = activeConversation
    ? getConversationDealer(activeConversation)
    : undefined

  // IMAGE_UPLOAD_START
  const handleSend = (text: string, image?: File) => {
    if (!activeId) return

    const imageUrl = image ? URL.createObjectURL(image) : undefined

    if (imageUrl) {
      imageUrlsRef.current.push(imageUrl)
    }

    setMessagesByConversation((prev) => ({
      ...prev,
      [activeId]: [
        ...(prev[activeId] ?? []),
        {
          id: `${activeId}-${Date.now()}`,
          sender: "me",
          text,
          sentAt: new Date().toISOString(),
          imageUrl,
          imageName: image?.name,
        },
      ],
    }))
  }
  // IMAGE_UPLOAD_END

  return (
    <div className="flex h-[calc(100vh-6.5rem)] w-full overflow-hidden rounded-2xl border border-border bg-card">
      <div
        className={cn(
          "flex w-full shrink-0 flex-col border-border md:w-80 md:border-r",
          activeId && "hidden md:flex"
        )}
      >
        <div className="flex flex-col gap-1 p-4">
          <h1 className="text-lg font-bold text-foreground">Messages</h1>
          <p className="text-sm text-muted-foreground">
            Design Preview - Demo conversations only. Not connected to Firebase.
          </p>
        </div>

        <div className="px-4 pb-3">
          <Field>
            <FieldLabel htmlFor="chat-search" className="sr-only">
              Search chats
            </FieldLabel>
            <InputGroup className="rounded-full bg-secondary">
              <InputGroupAddon align="inline-start">
                <Search className="size-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="chat-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search chats"
              />
            </InputGroup>
          </Field>
        </div>

        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          {filteredConversations.map((conversation) => {
            const dealer = getPreviewConversationDealer(conversation)
            if (!dealer) return null

            const messages = messagesByConversation[conversation.id] ?? []

            return (
              <ConversationListItem
                key={conversation.id}
                dealer={dealer}
                lastMessage={messages[messages.length - 1]}
                active={conversation.id === activeId}
                onClick={() => setActiveId(conversation.id)}
              />
            )
          })}
        </div>
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          !activeId && "hidden md:flex"
        )}
      >
        {activeConversation && activeDealer ? (
          <>
            <ChatConversationHeader
              dealer={activeDealer}
              onBack={() => setActiveId(null)}
            />
            <ChatMessageList
              messages={messagesByConversation[activeConversation.id] ?? []}
            />
            <ChatComposer
              showAttach
              placeholder="Type a demo message..."
              onSend={handleSend}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-muted-foreground">
            Select a conversation to start chatting.
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatsClient