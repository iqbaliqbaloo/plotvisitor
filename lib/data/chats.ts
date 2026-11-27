import type {
  Dealer,
} from "./dealers"

export interface ChatMessage {
  id: string

  sender:
    | "me"
    | "other"

  text: string

  sentAt: string

  audioUrl?: string

  audioMimeType?: string

  imageUrl?: string

  imageName?: string
}

export interface Conversation {
  id: string

  dealerId: string

  messages: ChatMessage[]
}

/*
 * Dummy chat records removed.
 *
 * Real chat data is not hardcoded here.
 * Keep this empty until the official Firebase
 * chat collection/schema is wired into the web app.
 */
export const conversations: Conversation[] = []

export function getConversationDealer(
  _conversation: Conversation
): Dealer | undefined {
  return undefined
}