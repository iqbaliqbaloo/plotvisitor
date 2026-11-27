"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  ImagePlus,
  Mic,
  Pause,
  Play,
  Send,
  Trash2,
  X,
} from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import type * as z from "zod"

import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { chatMessageSchema } from "@/schemas/chat-schema"

type ChatMessageValues = z.infer<typeof chatMessageSchema>

interface ChatComposerProps {
  onSend: (message: string, image?: File) => void
  onSendVoice?: (audioUrl: string, audioMimeType: string) => void
  placeholder?: string
  showAttach?: boolean
  showMic?: boolean
  voicePageHref?: string
}

const ChatComposer = ({
  onSend,
  onSendVoice,
  placeholder = "Message...",
  showAttach = false,
  showMic = false,
  voicePageHref,
}: ChatComposerProps) => {
  const form = useForm<ChatMessageValues>({
    resolver: zodResolver(chatMessageSchema),
    defaultValues: { message: "" },
  })

  const message = useWatch({
    control: form.control,
    name: "message",
  })

  const imageInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState("")

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioPreviewUrlRef = useRef<string | null>(null)
  const shouldDiscardRecordingRef = useRef(false)
  const shouldSendRecordingRef = useRef(false)

  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null)
  const [audioMimeType, setAudioMimeType] = useState("")

  useEffect(() => {
    return () => {
      shouldDiscardRecordingRef.current = true

      if (
        mediaRecorderRef.current?.state === "recording" ||
        mediaRecorderRef.current?.state === "paused"
      ) {
        mediaRecorderRef.current.stop()
      }

      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())

      if (audioPreviewUrlRef.current) {
        URL.revokeObjectURL(audioPreviewUrlRef.current)
      }
    }
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    if (!isRecording || isPaused) return

    const timer = window.setInterval(() => {
      setRecordingSeconds((currentSeconds) => currentSeconds + 1)
    }, 1000)

    return () => {
      window.clearInterval(timer)
    }
  }, [isPaused, isRecording])

  const clearImage = () => {
    setSelectedImage(null)
    setPreviewUrl("")

    if (imageInputRef.current) {
      imageInputRef.current.value = ""
    }
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const image = event.target.files?.[0]

    if (!image || !["image/jpeg", "image/png"].includes(image.type)) {
      clearImage()
      return
    }

    setSelectedImage(image)
    setPreviewUrl(URL.createObjectURL(image))
  }

  const formatRecordingTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`
  }

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return

    try {
      if (audioPreviewUrlRef.current) {
        URL.revokeObjectURL(audioPreviewUrlRef.current)
        audioPreviewUrlRef.current = null
        setAudioPreviewUrl(null)
      }

      shouldDiscardRecordingRef.current = false
      shouldSendRecordingRef.current = false
      setIsPaused(false)
      setRecordingSeconds(0)
      setAudioMimeType("")

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })

      const mediaRecorder = new MediaRecorder(stream)

      mediaStreamRef.current = stream
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      })

      mediaRecorder.addEventListener("stop", () => {
        const shouldDiscard = shouldDiscardRecordingRef.current
        const shouldSend = shouldSendRecordingRef.current

        shouldDiscardRecordingRef.current = false
        shouldSendRecordingRef.current = false

        setIsRecording(false)
        setIsPaused(false)
        setRecordingSeconds(0)

        stream.getTracks().forEach((track) => track.stop())
        mediaStreamRef.current = null
        mediaRecorderRef.current = null

        if (shouldDiscard || audioChunksRef.current.length === 0) {
          audioChunksRef.current = []
          return
        }

        const mimeType = mediaRecorder.mimeType || "audio/webm"

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType,
        })

        const generatedAudioUrl = URL.createObjectURL(audioBlob)

        audioChunksRef.current = []

        if (shouldSend && onSendVoice) {
          onSendVoice(generatedAudioUrl, mimeType)
          form.reset()
          return
        }

        audioPreviewUrlRef.current = generatedAudioUrl
        setAudioMimeType(mimeType)
        setAudioPreviewUrl(generatedAudioUrl)
      })

      mediaRecorder.start()
      setIsRecording(true)
    } catch {
      setIsRecording(false)
      setIsPaused(false)
      setRecordingSeconds(0)

      shouldDiscardRecordingRef.current = false
      shouldSendRecordingRef.current = false
      audioChunksRef.current = []

      mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
      mediaRecorderRef.current = null
    }
  }

  const stopRecording = () => {
    if (
      mediaRecorderRef.current?.state === "recording" ||
      mediaRecorderRef.current?.state === "paused"
    ) {
      mediaRecorderRef.current.stop()
    }
  }

  const togglePauseRecording = () => {
    const mediaRecorder = mediaRecorderRef.current

    if (!mediaRecorder) return

    if (mediaRecorder.state === "recording") {
      mediaRecorder.pause()
      setIsPaused(true)
      return
    }

    if (mediaRecorder.state === "paused") {
      mediaRecorder.resume()
      setIsPaused(false)
    }
  }

  const cancelVoiceRecording = () => {
    shouldDiscardRecordingRef.current = true
    shouldSendRecordingRef.current = false
    audioChunksRef.current = []

    if (audioPreviewUrlRef.current) {
      URL.revokeObjectURL(audioPreviewUrlRef.current)
      audioPreviewUrlRef.current = null
    }

    setAudioPreviewUrl(null)
    setAudioMimeType("")
    setIsRecording(false)
    setIsPaused(false)
    setRecordingSeconds(0)

    if (
      mediaRecorderRef.current?.state === "recording" ||
      mediaRecorderRef.current?.state === "paused"
    ) {
      mediaRecorderRef.current.stop()
    } else {
      shouldDiscardRecordingRef.current = false
    }

    mediaStreamRef.current?.getTracks().forEach((track) => track.stop())
    mediaStreamRef.current = null
  }

  const sendActiveRecording = () => {
    if (
      !onSendVoice ||
      (mediaRecorderRef.current?.state !== "recording" &&
        mediaRecorderRef.current?.state !== "paused")
    ) {
      return
    }

    shouldDiscardRecordingRef.current = false
    shouldSendRecordingRef.current = true
    stopRecording()
  }

  const handleVoiceRecording = () => {
    if (isRecording) {
      stopRecording()
      return
    }

    void startRecording()
  }

  const sendVoiceMessage = () => {
    if (!audioPreviewUrl || !onSendVoice) return

    onSendVoice(audioPreviewUrl, audioMimeType)

    audioPreviewUrlRef.current = null
    setAudioPreviewUrl(null)
    setAudioMimeType("")
    setRecordingSeconds(0)
    setIsPaused(false)

    form.reset()
  }

  const onSubmit = (values: ChatMessageValues) => {
    onSend(values.message.trim(), selectedImage ?? undefined)
    form.reset()
    clearImage()
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isRecording) {
      sendActiveRecording()
      return
    }

    if (audioPreviewUrl) {
      sendVoiceMessage()
      return
    }

    if (!message?.trim() && selectedImage) {
      onSend("", selectedImage)
      form.reset()
      clearImage()
      return
    }

    void form.handleSubmit(onSubmit)(event)
  }

  const canSend =
    isRecording ||
    Boolean(audioPreviewUrl) ||
    Boolean(message?.trim()) ||
    Boolean(selectedImage)

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="flex flex-col border-t border-border p-3"
    >
      {selectedImage && previewUrl && (
        <div className="mb-2 flex w-fit items-center gap-2 rounded-xl border border-border bg-secondary p-2">
          <img
            src={previewUrl}
            alt={selectedImage.name}
            className="size-14 rounded-lg object-cover"
          />

          <span className="max-w-40 truncate text-xs text-foreground">
            {selectedImage.name}
          </span>

          <button
            type="button"
            onClick={clearImage}
            aria-label="Remove selected image"
            className="flex size-6 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5">
        {showAttach && !isRecording && !audioPreviewUrl && (
          <>
            <input
              ref={imageInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handleImageChange}
              className="hidden"
              aria-label="Select image"
            />

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              aria-label="Attach image"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground",
                selectedImage && "text-primary"
              )}
            >
              <ImagePlus className="size-5" />
            </button>
          </>
        )}

        {isRecording ? (
          <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-card px-3">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 rounded-full bg-destructive",
                !isPaused && "animate-pulse"
              )}
            />

            <span className="shrink-0 text-xs font-medium tabular-nums text-foreground">
              {formatRecordingTime(recordingSeconds)}
            </span>

            <div
              aria-label={
                isPaused ? "Recording paused" : "Recording in progress"
              }
              className="flex min-w-0 flex-1 items-center justify-center gap-0.5 overflow-hidden"
            >
              {[10, 18, 14, 24, 16, 28, 20, 12, 22, 16, 26, 14].map(
                (height, index) => (
                  <span
                    key={`${height}-${index}`}
                    aria-hidden="true"
                    className={cn(
                      "w-0.5 shrink-0 rounded-full bg-primary",
                      !isPaused && "animate-pulse"
                    )}
                    style={{
                      height,
                      animationDelay: `${index * 80}ms`,
                      animationDuration: "800ms",
                    }}
                  />
                )
              )}
            </div>

            <button
              type="button"
              aria-label={isPaused ? "Resume recording" : "Pause recording"}
              aria-pressed={isPaused}
              onClick={togglePauseRecording}
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              {isPaused ? (
                <Play className="size-4" />
              ) : (
                <Pause className="size-4" />
              )}
            </button>

            <button
              type="button"
              aria-label="Cancel recording"
              onClick={cancelVoiceRecording}
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ) : audioPreviewUrl ? (
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <audio
              controls
              src={audioPreviewUrl}
              className="h-9 min-w-0 flex-1"
            />

            <button
              type="button"
              aria-label="Discard voice recording"
              onClick={cancelVoiceRecording}
              className="flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="size-5" />
            </button>
          </div>
        ) : (
          <Controller
            name="message"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="flex-1">
                <FieldLabel htmlFor="chat-message" className="sr-only">
                  Message
                </FieldLabel>

                <Input
                  {...field}
                  id="chat-message"
                  aria-invalid={fieldState.invalid}
                  placeholder={placeholder}
                  autoComplete="off"
                  className="rounded-full bg-card px-4 shadow-none"
                />
              </Field>
            )}
          />
        )}

        {showMic && !isRecording && !audioPreviewUrl && (
          <>
            {voicePageHref ? (
              <Link
                href={voicePageHref}
                aria-label="Open Voice AI Chat"
                className="flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mic className="size-5" />
              </Link>
            ) : (
              <button
                type="button"
                aria-label="Start recording"
                onClick={handleVoiceRecording}
                disabled={!onSendVoice}
                className="flex size-9 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Mic className="size-5" />
              </button>
            )}
          </>
        )}

        <button
          type="submit"
          disabled={!canSend || (isRecording && !onSendVoice)}
          aria-label={isRecording ? "Send voice recording" : "Send message"}
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors",
            canSend
              ? "hover:text-primary"
              : "cursor-not-allowed text-muted-foreground/50"
          )}
        >
          <Send className="size-5" />
        </button>
      </div>
    </form>
  )
}

export default ChatComposer