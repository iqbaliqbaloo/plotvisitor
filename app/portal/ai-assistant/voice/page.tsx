import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Mic, Square } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Voice AI Chat | PlotVisitor Portal",
}

const VoiceAssistantPage = () => {
  return (
    <div className="flex h-[calc(100vh-7rem)] min-h-0 flex-col gap-4 overflow-hidden">
      <header className="grid shrink-0 grid-cols-[2.5rem_1fr_2.5rem] items-center">
        <Link
          href="/portal/ai-assistant"
          aria-label="Back to AI Assistant"
          className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
        >
          <ArrowLeft className="size-5" />
        </Link>

        <h1 className="text-center text-xl font-bold text-foreground">
          Voice AI Chat
        </h1>

        <div aria-hidden="true" className="size-10" />
      </header>

      <section className="shrink-0 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-bold text-foreground">
            Talk about real estate
          </h2>

          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Voice chat follows the same rules as text chat. Ask about property,
            areas, renting, buying, or investment.
          </p>
        </div>
      </section>

      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex size-16 items-center justify-center">
            <span className="absolute size-16 animate-ping rounded-full bg-primary/10" />
            <span className="absolute size-12 rounded-full bg-primary/10" />

            <div className="relative flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Mic className="size-5" />
            </div>
          </div>

          <p className="text-base font-semibold text-foreground">
            Listening...
          </p>
        </div>
      </div>

      <section className="min-h-0 flex-1 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex h-full flex-col gap-4">
          <h2 className="shrink-0 text-sm font-semibold text-muted-foreground">
            AI Response
          </h2>

          <p className="text-base text-foreground">...</p>
        </div>
      </section>

      <Link
        href="/portal/ai-assistant"
        className={cn(
          buttonVariants({
            variant: "outline",
            size: "lg",
          }),
          "h-12 w-full shrink-0 gap-2 rounded-full border-destructive text-destructive hover:bg-destructive/5 hover:text-destructive"
        )}
      >
        <Square className="size-4" />
        Close Voice Session
      </Link>
    </div>
  )
}

export default VoiceAssistantPage