"use client"
import ContactTypingText from "@/components/shared/ContactTypingText"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bot, MessageCircle, Send, X } from "lucide-react"
/* PV_GLOBAL_SPEED_S1: Firebase loaded on demand */
import type { PlotVisitorAiHistoryMessage } from "@/lib/firebase/functions"
import WhatsappIcon from "@/components/shared/WhatsappIcon"

type Message = { role: "user" | "assistant"; content: string }

export default function FloatingActions() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [needsSignIn, setNeedsSignIn] = useState(false)
  const [error, setError] = useState("")
  const [whatsappClicked, setWhatsappClicked] = useState(false)
  const [popupsReady, setPopupsReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setWhatsappClicked(sessionStorage.getItem("pv-whatsapp-popup-clicked") === "yes")
      } catch {
        // Browser storage may be unavailable.
      }
      setPopupsReady(true)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!open) return

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("keydown", onEscape)
    return () => document.removeEventListener("keydown", onEscape)
  }, [open])

  const dismissPopup = (kind: "chat" | "whatsapp") => {
    if (kind === "chat") {
      // Chat tooltip visibility follows the open state.
    } else {
      setWhatsappClicked(true)
    }

    try {
      sessionStorage.setItem(
        kind === "chat" ? "pv-chat-popup-clicked" : "pv-whatsapp-popup-clicked",
        "yes"
      )
    } catch {
      // Continue even if storage is unavailable.
    }
  }

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const text = input.trim()
    if (!text || pending) return

    setPending(true)
    setError("")
    setNeedsSignIn(false)

    try {
      const { firebaseAuth } = await import("@/lib/firebase/client")
      await firebaseAuth.authStateReady()

      if (!firebaseAuth.currentUser) {
        setNeedsSignIn(true)
        setError("Sign in first to use the PlotVisitor AI assistant.")
        return
      }

      const { askPlotVisitorAi } = await import("@/lib/firebase/functions")

      const history: PlotVisitorAiHistoryMessage[] = messages.slice(-8)

      setMessages(previous => [
        ...previous,
        { role: "user", content: text }
      ])

      setInput("")

      const response = await askPlotVisitorAi(text, history)

      if (!response.answer?.trim()) {
        throw new Error("Empty AI response")
      }

      setMessages(previous => [
        ...previous,
        { role: "assistant", content: response.answer }
      ])
    } catch {
      setError("AI is currently unavailable. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="pv-floating-actions fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-[90] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      {open && (
        <section aria-label="PlotVisitor AI chat" className="pv-ai-chat-panel flex h-[min(70vh,490px)] w-[min(calc(100vw-2rem),370px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-[#102B4D] px-4 py-3 text-white">
            <span className="flex items-center gap-2 text-sm font-semibold"><Bot size={19}/> PlotVisitor AI</span>
            <button aria-label="Close AI chat" type="button" onClick={() => setOpen(false)}><X size={19}/></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" aria-live="polite">
            <p className="rounded-xl bg-slate-100 p-3 text-slate-700">Ask me about buying, selling and property in Pakistan.</p>
            {messages.map((message, index) => (
              <p key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-xl p-3 ${message.role === "user" ? "ml-auto bg-emerald-100" : "bg-slate-100"}`}>{message.content}</p>
            ))}
            {pending && <p className="text-slate-500">Thinking...</p>}
            {error && <p role="alert" className="text-red-600">{error} {needsSignIn && <Link href="/auth" className="font-semibold underline">Sign in</Link>}</p>}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-3">
            <input aria-label="Ask PlotVisitor AI" placeholder="Ask a property question..." value={input} onChange={(event) => setInput(event.target.value)} maxLength={1000} className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-[#D5A52A]" />
            <button disabled={pending || !input.trim()} type="submit" aria-label="Send message" className="rounded-lg bg-[#102B4D] px-3 text-white disabled:opacity-50"><Send size={18}/></button>
          </form>
        </section>
      )}
      <div className="flex flex-col items-end gap-3">
        <div className="flex items-center gap-2">
          {popupsReady && !open && (
            <span className="pointer-events-none max-w-[210px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#102B4D] shadow-lg sm:text-sm"><ContactTypingText text="Need help finding a property?" delay={0} /></span>
          )}

          <button
            type="button"
            onClick={() => {
              dismissPopup("chat")
              setOpen((value) => !value)
            }}
            aria-label={open ? "Close PlotVisitor AI assistant" : "Open PlotVisitor AI assistant"}
            aria-expanded={open}
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#102B4D] text-white shadow-lg transition hover:bg-[#173D68]"
          >
            <MessageCircle size={23} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {popupsReady && !whatsappClicked && (
            <span className="pointer-events-none max-w-[210px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#102B4D] shadow-lg sm:text-sm"><ContactTypingText text="Talk to our team on WhatsApp" delay={1200} /></span>
          )}

          <a
            href="https://wa.me/923297675682?text=Hello%20PlotVisitor%2C%20I%20need%20help%20with%20a%20property."
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => dismissPopup("whatsapp")}
            aria-label="Chat with PlotVisitor on WhatsApp"
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:bg-[#1caa50]"
          >
            <WhatsappIcon className="size-7" />
          </a>
        </div>
      </div>
    </div>
  )
}

