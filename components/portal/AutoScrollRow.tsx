"use client"

import {
  useEffect,
  useRef,
  type ReactNode,
} from "react"

export default function AutoScrollRow({
  children,
  interval = 3200,
}: {
  children: ReactNode
  interval?: number
}) {
  const viewportRef =
    useRef<HTMLDivElement>(null)

  const pausedRef =
    useRef(false)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const viewport = viewportRef.current

      if (
        !viewport ||
        pausedRef.current ||
        viewport.scrollWidth <= viewport.clientWidth + 4
      ) {
        return
      }

      const firstItem =
        viewport.firstElementChild as HTMLElement | null

      const gap = 20
      const step =
        (firstItem?.getBoundingClientRect().width ??
          Math.max(viewport.clientWidth * 0.8, 280)) + gap

      const maxScroll =
        viewport.scrollWidth - viewport.clientWidth

      const nextLeft =
        viewport.scrollLeft + step

      if (nextLeft >= maxScroll - 8) {
        viewport.scrollTo({
          left: 0,
          behavior: "smooth",
        })

        return
      }

      viewport.scrollTo({
        left: nextLeft,
        behavior: "smooth",
      })
    }, interval)

    return () =>
      window.clearInterval(timer)
  }, [interval])

  return (
    <div
      ref={viewportRef}
      onMouseEnter={() => {
        pausedRef.current = true
      }}
      onMouseLeave={() => {
        pausedRef.current = false
      }}
      onTouchStart={() => {
        pausedRef.current = true
      }}
      onTouchEnd={() => {
        pausedRef.current = false
      }}
      className="flex w-full max-w-full gap-5 overflow-x-hidden scroll-smooth px-1 py-2"
    >
      {children}
    </div>
  )
}
