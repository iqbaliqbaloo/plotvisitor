"use client"

import { useState } from "react"
import { Bot } from "lucide-react"
import { FirebaseError } from "firebase/app"

import type { ChatMessage } from "@/lib/data/chats"
import ChatComposer from "@/components/portal/chat/ChatComposer"
import ChatMessageList from "@/components/portal/chat/ChatMessageList"
import { firebaseAuth } from "@/lib/firebase/client"
import {
  askPlotVisitorAi,
  type PlotVisitorAiHistoryMessage,
} from "@/lib/firebase/functions"

const AI_SEED_MESSAGE: ChatMessage = {
  id: "ai-seed-1",
  sender: "other",
  text: "Hello! I'm PlotVisitor AI. Ask me anything about real estate in Pakistan.",
  sentAt: new Date().toISOString(),
}

const AiAssistantClient = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    AI_SEED_MESSAGE,
  ])
  const [isThinking, setIsThinking] = useState(false)
  const [error, setError] = useState("")

  const handleSend = async (text: string) => {
    const message = text.trim()

    if (!message || isThinking) return

    setError("")

    if (!firebaseAuth.currentUser) {
      setError("Please sign in to use PlotVisitor AI.")
      return
    }

    const history: PlotVisitorAiHistoryMessage[] = messages
      .filter((item) => item.id !== AI_SEED_MESSAGE.id)
      .filter((item) => !item.audioUrl && item.text.trim())
      .map((item) => ({
        role: item.sender === "me" ? "user" : "assistant",
        content: item.text,
      }))

    const userMessage: ChatMessage = {
      id: `me-${Date.now()}`,
      sender: "me",
      text: message,
      sentAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsThinking(true)

    try {
      const result = await askPlotVisitorAi(message, history)

      if (!result.answer?.trim()) {
        throw new Error("AI returned an empty response.")
      }

      const reply: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "other",
        text: result.answer,
        sentAt: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, reply])
    } catch (err) {
      console.error("PlotVisitor AI error:", err)

      if (err instanceof FirebaseError) {
        if (err.code === "functions/resource-exhausted") {
          setError("AI usage limit reached. Please try again later.")
        } else if (err.code === "functions/unauthenticated") {
          setError("Please sign in again to use AI.")
        } else {
          setError("AI is temporarily unavailable. Please try again.")
        }
      } else {
        setError("Unable to get AI response. Please try again.")
      }
    } finally {
      setIsThinking(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-6.5rem)] w-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-start gap-3 border-b border-border bg-secondary/40 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Bot className="size-5" />
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-bold text-foreground">
            PlotVisitor AI Assistant
          </span>

          <span className="text-xs text-muted-foreground">
            Ask about buying, selling, renting, plots, houses and investment.
          </span>
        </div>
      </div>

      <ChatMessageList messages={messages} />

      {isThinking && (
        <p className="px-4 pb-2 text-xs text-muted-foreground">
          AI is thinking...
        </p>
      )}

      {error && (
        <p role="alert" className="px-4 pb-2 text-xs text-red-500">
          {error}
        </p>
      )}

      <ChatComposer
        showMic={false}
        placeholder="Ask PlotVisitor AI..."
        onSend={handleSend}
      />
    </div>
  )
}

export default AiAssistantClient
