"use client"

import {
  Children,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import { cn } from "@/lib/utils"

interface AutoCarouselProps {
  children: ReactNode
  className?: string
  slideClassName?: string
  gapPx?: number

  /**
   * Continuous movement speed.
   * Example:
   * 25 = slow
   * 35 = normal
   * 45 = faster
   */
  speedPxPerSecond?: number

  pauseOnHover?: boolean
}

const AutoCarousel = ({
  children,
  className,
  slideClassName,
  gapPx = 20,
  speedPxPerSecond = 36,
  pauseOnHover = true,
}: AutoCarouselProps) => {
  const items =
    useMemo(
      () =>
        Children.toArray(
          children
        ),
      [children]
    )

  const containerRef =
    useRef<HTMLDivElement>(
      null
    )

  const firstGroupRef =
    useRef<HTMLDivElement>(
      null
    )

  const trackRef =
    useRef<HTMLDivElement>(
      null
    )

  const animationFrameRef =
    useRef<number | null>(
      null
    )

  const lastTimeRef =
    useRef<number | null>(
      null
    )

  const offsetRef =
    useRef(0)

  const pausedRef =
    useRef(false)

  const [
    loopDistance,
    setLoopDistance,
  ] =
    useState(0)

  const [
    repeatCount,
    setRepeatCount,
  ] =
    useState(2)

  useEffect(() => {
    const measure = () => {
      const container =
        containerRef.current

      const firstGroup =
        firstGroupRef.current

      if (
        !container ||
        !firstGroup
      ) {
        return
      }

      const groupWidth =
        firstGroup.getBoundingClientRect()
          .width

      const containerWidth =
        container.getBoundingClientRect()
          .width

      if (
        groupWidth <= 0
      ) {
        return
      }

      const distance =
        groupWidth +
        gapPx

      setLoopDistance(
        distance
      )

      const requiredCopies =
        Math.max(
          2,
          Math.ceil(
            containerWidth /
              distance
          ) + 2
        )

      setRepeatCount(
        requiredCopies
      )
    }

    measure()

    const observer =
      new ResizeObserver(
        measure
      )

    if (
      containerRef.current
    ) {
      observer.observe(
        containerRef.current
      )
    }

    if (
      firstGroupRef.current
    ) {
      observer.observe(
        firstGroupRef.current
      )
    }

    window.addEventListener(
      "resize",
      measure
    )

    return () => {
      observer.disconnect()

      window.removeEventListener(
        "resize",
        measure
      )
    }
  }, [
    gapPx,
    items.length,
  ])

  useEffect(() => {
    if (
      items.length < 2 ||
      loopDistance <= 0
    ) {
      return
    }

    const animate = (
      time: number
    ) => {
      if (
        lastTimeRef.current ===
        null
      ) {
        lastTimeRef.current =
          time
      }

      const delta =
        Math.min(
          time -
            lastTimeRef.current,
          50
        )

      lastTimeRef.current =
        time

      if (
        !pausedRef.current
      ) {
        offsetRef.current +=
          (speedPxPerSecond *
            delta) /
          1000

        if (
          offsetRef.current >=
          loopDistance
        ) {
          offsetRef.current =
            offsetRef.current %
            loopDistance
        }

        if (
          trackRef.current
        ) {
          trackRef.current.style.transform =
            `translate3d(-${offsetRef.current}px, 0, 0)`
        }
      }

      animationFrameRef.current =
        window.requestAnimationFrame(
          animate
        )
    }

    animationFrameRef.current =
      window.requestAnimationFrame(
        animate
      )

    return () => {
      if (
        animationFrameRef.current !==
        null
      ) {
        window.cancelAnimationFrame(
          animationFrameRef.current
        )
      }

      animationFrameRef.current =
        null

      lastTimeRef.current =
        null
    }
  }, [
    items.length,
    loopDistance,
    speedPxPerSecond,
  ])

  useEffect(() => {
    offsetRef.current = 0

    if (
      trackRef.current
    ) {
      trackRef.current.style.transform =
        "translate3d(0, 0, 0)"
    }
  }, [
    items,
  ])

  if (
    items.length === 0
  ) {
    return null
  }

  return (
    <div
      ref={
        containerRef
      }
      className={cn(
        "relative w-full min-w-0 max-w-full overflow-hidden",
        className
      )}
      onMouseEnter={() => {
        if (
          pauseOnHover
        ) {
          pausedRef.current =
            true
        }
      }}
      onMouseLeave={() => {
        pausedRef.current =
          false
      }}
    >
      <div
        ref={
          trackRef
        }
        className="flex w-max min-w-max will-change-transform"
        style={{
          gap: `${gapPx}px`,
        }}
      >
        {Array.from({
          length:
            items.length > 1
              ? repeatCount
              : 1,
        }).map(
          (
            _,
            groupIndex
          ) => (
            <div
              key={
                `carousel-group-${groupIndex}`
              }
              ref={
                groupIndex ===
                0
                  ? firstGroupRef
                  : undefined
              }
              className="flex shrink-0"
              style={{
                gap: `${gapPx}px`,
              }}
            >
              {items.map(
                (
                  item,
                  itemIndex
                ) => (
                  <div
                    key={
                      `${groupIndex}-${itemIndex}`
                    }
                    className={cn(
                      "shrink-0",
                      slideClassName
                    )}
                  >
                    {item}
                  </div>
                )
              )}
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default AutoCarousel