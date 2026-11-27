"use client"

import { useEffect, useRef, useState } from "react"
import { Mic, MicOff } from "lucide-react"

type SpeechResult = { transcript: string }
type SpeechEvent = { results: ArrayLike<ArrayLike<SpeechResult>> }
type SpeechErrorEvent = { error: string }
type SpeechInstance = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: SpeechEvent) => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type SpeechConstructor = new () => SpeechInstance

type SpeechWindow = Window & {
  SpeechRecognition?: SpeechConstructor
  webkitSpeechRecognition?: SpeechConstructor
}

type Props = { onTranscript: (text: string) => void }

/** PV_MOBILE_VOICE_SEARCH_V1: actual speech-to-text; typing remains available. */
export default function VoiceSearchButton({ onTranscript }: Props) {
  const recognition = useRef<SpeechInstance | null>(null)
  const [listening, setListening] = useState(false)
  /* Language selector removed for compact mobile search. */
  const [error, setError] = useState("")

  useEffect(() => () => { recognition.current?.stop() }, [])

  function toggle() {
    if (listening) {
      recognition.current?.stop()
      setListening(false)
      return
    }

    const supported = window as SpeechWindow
    const SpeechAPI = supported.SpeechRecognition ?? supported.webkitSpeechRecognition
    if (!SpeechAPI) {
      setError("Voice search isn't supported here. Please type your search.")
      return
    }

    const instance = new SpeechAPI()
    recognition.current = instance
    instance.lang = "en-PK"
    instance.continuous = false
    instance.interimResults = false
    instance.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() ?? ""
      if (transcript) {
        onTranscript(transcript)
        setError("")
      } else {
        setError("No speech was recognized. Try again or type your search.")
      }
    }
    instance.onerror = (event) => {
      setListening(false)
      setError(event.error === "not-allowed"
        ? "Microphone permission was denied. Enable it in browser settings."
        : "Voice recognition failed. You can type your search instead.")
    }
    instance.onend = () => {
      setListening(false)
      recognition.current = null
    }
    try {
      setError("")
      instance.start()
      setListening(true)
    } catch {
      setListening(false)
      setError("Unable to start voice search. Try typing instead.")
    }
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      <button
        type="button"
        aria-label={listening ? "Stop voice search" : "Start voice search"}
        aria-pressed={listening}
        title={listening ? "Listening. Tap to stop." : "Search by voice"}
        onClick={(event) => { event.preventDefault(); toggle() }}
        className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full transition sm:size-7 ${listening ? "bg-rose-100 text-rose-700" : "text-[#102B4D] hover:bg-[#FFF4D9]"}`}
      >
        {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
      </button>
      {error && <span role="alert" className="sr-only">{error}</span>}
      <span className="sr-only" role="status">{listening ? "Listening for search terms" : "Voice search idle"}</span>
    </span>
  )
}