"use client"

import { useEffect, useState } from "react"

type Props = {
  text: string
  delay?: number
}

const CHAT = "Need help finding a property?"
const WHATSAPP = "Talk to our team on WhatsApp"

const TYPE_MS = 60
const HOLD_MS = 5000
const HIDDEN_MS = 10000

const CHAT_DURATION = CHAT.length * TYPE_MS
const WHATSAPP_DURATION = WHATSAPP.length * TYPE_MS
const TYPING_END = CHAT_DURATION + WHATSAPP_DURATION
const HIDE_AT = TYPING_END + HOLD_MS
const CYCLE_MS = HIDE_AT + HIDDEN_MS

// One shared clock for both contact messages.
let sharedStart: number | null = null

function getAnimationFrame(
  text: string,
  elapsed: number,
) {
  const phase = elapsed % CYCLE_MS
  const isChat = text === CHAT
  const isWhatsApp = text === WHATSAPP

  if (phase >= HIDE_AT) {
    return { content: "", visible: false }
  }

  if (isChat) {
    const letters = Math.min(
      CHAT.length,
      Math.floor(phase / TYPE_MS),
    )

    return {
      content: CHAT.slice(0, letters),
      visible: letters > 0,
    }
  }

  if (isWhatsApp) {
    if (phase < CHAT_DURATION) {
      return { content: "", visible: false }
    }

    const letters = Math.min(
      WHATSAPP.length,
      Math.floor(
        (phase - CHAT_DURATION) / TYPE_MS,
      ),
    )

    return {
      content: WHATSAPP.slice(0, letters),
      visible: letters > 0,
    }
  }

  // Fallback for other messages.
  return {
    content: text,
    visible: true,
  }
}

export default function ContactTypingText({
  text,
}: Props) {
  const [frame, setFrame] = useState({
    content: "",
    visible: false,
  })

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    )

    if (sharedStart === null) {
      sharedStart = Date.now()
    }

    // PV_CONTACT_STATE_FIX_V1

    let previousContent = ""
    let previousVisible = false
    let timer: number | undefined
    let disposed = false

    const stop = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer)
        timer = undefined
      }
    }

    const update = () => {
      stop()

      if (disposed || document.hidden) return

      const elapsed = Date.now() - (sharedStart ?? Date.now())

      const next = media.matches
        ? { content: text, visible: true }
        : getAnimationFrame(text, elapsed)

      if (
        previousContent !== next.content ||
        previousVisible !== next.visible
      ) {
        previousContent = next.content
        previousVisible = next.visible

        setFrame(previous => {
          if (
            previous.content === next.content &&
            previous.visible === next.visible
          ) {
            return previous
          }

          return next
        })
      }

      if (!media.matches) {
        const phase = elapsed % CYCLE_MS

        const delay =
          phase >= HIDE_AT
            ? Math.max(60, CYCLE_MS - phase)
            : phase >= TYPING_END
              ? Math.max(60, HIDE_AT - phase)
              : TYPE_MS

        timer = window.setTimeout(update, delay)
      }
    }

    timer = window.setTimeout(update, 0)

    media.addEventListener("change", update)
    document.addEventListener("visibilitychange", update)

    return () => {
      disposed = true
      stop()
      media.removeEventListener("change", update)
      document.removeEventListener("visibilitychange", update)
    }

  }, [text])

  return (
    <>
      <span
        data-pv-contact-typing="true"
        data-visible={frame.visible ? "true" : "false"}
        className="relative block"
      >
        <span className="sr-only">{text}</span>
        <span
          className="invisible block"
          aria-hidden="true"
        >
          {text}
        </span>

        <span
          className="absolute inset-0"
          aria-hidden="true"
        >
          {frame.content}
        </span>
      </span>

      <style jsx global>{`
        *:has(
          > [data-pv-contact-typing="true"][data-visible="false"]
        ) {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: none;
        }

        *:has(
          > [data-pv-contact-typing="true"][data-visible="true"]
        ) {
          opacity: 1;
          visibility: visible;
          transition: opacity 180ms ease;
        }
      `}</style>
    </>
  )
}
