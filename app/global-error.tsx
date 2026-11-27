"use client"

import { useEffect } from "react"
import { ServerCrash, RotateCcw } from "lucide-react"

import "./globals.css"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body className="antialiased">
        <main className="flex min-h-screen w-full items-center justify-center bg-background px-4 py-16">
          <div className="flex w-full max-w-lg flex-col items-center gap-5 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/10">
              <ServerCrash className="size-7 text-primary" />
            </div>
            <span className="text-xs font-semibold tracking-widest text-gold uppercase md:text-sm">
              Error 500
            </span>
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              Something Went Wrong
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
              A critical error occurred and this page couldn&apos;t load.
              Please try refreshing.
            </p>
            <button
              type="button"
              onClick={() => reset()}
              className="mt-2 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
            >
              <RotateCcw className="size-4" />
              Try Again
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
