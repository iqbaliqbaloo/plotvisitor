"use client"

import { Pause, Play } from "lucide-react"
import { useRef, useState } from "react"

import { formatMessageTime } from "@/lib/chat-utils"
import type { ChatMessage } from "@/lib/data/chats"
import { cn } from "@/lib/utils"

interface ChatMessageBubbleProps {
  message: ChatMessage
}

interface VoiceMessagePlayerProps {
  audioUrl: string
  isOutgoing: boolean
}

const VOICE_WAVEFORM_HEIGHTS = [
  8, 14, 20, 12, 18, 24, 16, 10, 22, 16, 26, 14, 20, 10, 18, 24, 12, 16,
]

const VoiceMessagePlayer = ({
  audioUrl,
  isOutgoing,
}: VoiceMessagePlayerProps) => {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  const updateDuration = () => {
    const audio = audioRef.current

    if (!audio) return

    setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
  }

  const handleTimeUpdate = () => {
    const audio = audioRef.current

    if (!audio) return

    setCurrentTime(audio.currentTime)
  }

  const handleEnded = () => {
    const audio = audioRef.current

    if (!audio) return

    audio.currentTime = 0
    setCurrentTime(0)
    setIsPlaying(false)
  }

  const togglePlayback = async () => {
    const audio = audioRef.current

    if (!audio) return

    if (!audio.paused) {
      audio.pause()
      return
    }

    try {
      await audio.play()
    } catch {
      setIsPlaying(false)
    }
  }

  const formatAudioTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00"

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  const progress =
    duration > 0 ? Math.min(Math.max(currentTime / duration, 0), 1) : 0

  return (
    <div className="grid min-w-55 max-w-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[2.25rem_auto] gap-x-3">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        className="hidden"
        onLoadedMetadata={updateDuration}
        onDurationChange={updateDuration}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleEnded}
      />

      <button
        type="button"
        aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
        onClick={togglePlayback}
        className={cn(
          "col-start-1 row-start-1 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors",
          isOutgoing
            ? "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        )}
      >
        {isPlaying ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
      </button>

      <div
        aria-hidden="true"
        className="col-start-2 row-start-1 flex h-9 min-w-0 items-center justify-start gap-0.5 overflow-hidden"
      >
        {VOICE_WAVEFORM_HEIGHTS.map((height, index) => {
          const barProgress = (index + 1) / VOICE_WAVEFORM_HEIGHTS.length
          const isPlayed = barProgress <= progress

          return (
            <span
              key={`${height}-${index}`}
              className={cn(
                "w-0.5 shrink-0 rounded-full transition-colors",
                isOutgoing
                  ? isPlayed
                    ? "bg-primary-foreground"
                    : "bg-primary-foreground/45"
                  : isPlayed
                    ? "bg-primary"
                    : "bg-muted-foreground/40"
              )}
              style={{ height }}
            />
          )
        })}
      </div>

      <div
        className={cn(
          "col-start-2 row-start-2 flex items-center justify-between gap-3 text-[10px] tabular-nums",
          isOutgoing
            ? "text-primary-foreground/80"
            : "text-muted-foreground"
        )}
      >
        <span>{formatAudioTime(currentTime)}</span>
        <span>{formatAudioTime(duration)}</span>
      </div>
    </div>
  )
}

const ChatMessageBubble = ({ message }: ChatMessageBubbleProps) => {
  if (message.sender === "me") {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
          {message.audioUrl ? (
            <VoiceMessagePlayer audioUrl={message.audioUrl} isOutgoing />
          ) : (
            <>
              {message.imageUrl && (
                <img
                  src={message.imageUrl}
                  alt={message.imageName || "Uploaded image"}
                  className="mb-2 max-h-72 max-w-full rounded-xl object-contain"
                />
              )}

              {message.text && <p>{message.text}</p>}
            </>
          )}
        </div>

        <span className="text-xs text-muted-foreground">
          {formatMessageTime(message.sentAt)}
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1">
      {message.audioUrl ? (
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-secondary px-4 py-2.5">
          <VoiceMessagePlayer
            audioUrl={message.audioUrl}
            isOutgoing={false}
          />
        </div>
      ) : (
        <>
          {message.imageUrl && (
            <img
              src={message.imageUrl}
              alt={message.imageName || "Uploaded image"}
              className="max-h-72 max-w-[85%] rounded-xl object-contain"
            />
          )}

          {message.text && (
            <p className="max-w-[85%] text-sm leading-relaxed text-foreground">
              {message.text}
            </p>
          )}
        </>
      )}

      <span className="text-xs text-muted-foreground">
        {formatMessageTime(message.sentAt)}
      </span>
    </div>
  )
}

export default ChatMessageBubble