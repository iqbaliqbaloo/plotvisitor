"use client"

import {
  useEffect,
  useMemo,
  useState,
} from "react"

import Link from "next/link"

import {
  ArrowRight,
} from "lucide-react"

import {
  watchBanners,
  type LiveBanner,
} from "@/lib/firebase/banners"

const SLIDE_INTERVAL =
  5000

const UpgradeBanner = () => {
  const [
    banners,
    setBanners,
  ] =
    useState<
      LiveBanner[]
    >([])

  const [
    loading,
    setLoading,
  ] =
    useState(true)

  const [
    currentIndex,
    setCurrentIndex,
  ] =
    useState(0)

  useEffect(() => {
    return watchBanners(
      (
        liveBanners
      ) => {
        setBanners(
          liveBanners
        )

        setCurrentIndex(
          0
        )

        setLoading(
          false
        )
      },

      (
        error
      ) => {
        console.error(
          "Unable to load banners:",
          error
        )

        setLoading(
          false
        )
      }
    )
  }, [])

  useEffect(() => {
    if (
      banners.length <=
      1
    ) {
      return
    }

    const timer =
      window.setInterval(
        () => {
          setCurrentIndex(
            (
              current
            ) =>
              (
                current +
                1
              ) %
              banners.length
          )
        },

        SLIDE_INTERVAL
      )

    return () => {
      window.clearInterval(
        timer
      )
    }
  }, [
    banners.length,
  ])

  const currentBanner =
    useMemo(
      () =>
        banners[
          currentIndex
        ] ??
        null,

      [
        banners,
        currentIndex,
      ]
    )

  if (
    loading
  ) {
    return (
      <div className="h-[205px] animate-pulse rounded-2xl bg-muted sm:h-[220px]" />
    )
  }

  if (
    !currentBanner
  ) {
    return null
  }

  const hasButton =
    Boolean(
      currentBanner.buttonText &&
        currentBanner.buttonUrl
    )

  const BannerContent = (
    <div className="relative flex min-h-[205px] w-full items-center overflow-hidden rounded-2xl sm:min-h-[220px] lg:min-h-[235px]">
      <img
        src={
          currentBanner.imageUrl
        }
        alt={
          currentBanner.title ||
          "PlotVisitor banner"
        }
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />

      <div className="relative z-10 flex max-w-xl flex-col gap-3 px-5 py-6 text-white sm:px-7 lg:px-8">
        {currentBanner.title && (
          <h2 className="text-2xl font-bold leading-tight sm:text-3xl">
            {
              currentBanner.title
            }
          </h2>
        )}

        {currentBanner.subtitle && (
          <p className="max-w-md text-sm leading-6 text-white/85 sm:text-base">
            {
              currentBanner.subtitle
            }
          </p>
        )}

        {hasButton && (
          <span className="mt-1 inline-flex w-fit items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-105">
            {
              currentBanner.buttonText
            }

            <ArrowRight className="size-4" />
          </span>
        )}
      </div>

      {banners.length >
        1 && (
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/20 px-3 py-2 backdrop-blur-sm">
          {banners.map(
            (
              banner,
              index
            ) => (
              <button
                key={
                  banner.id
                }
                type="button"
                aria-label={`Show banner ${
                  index + 1
                }`}
                onClick={() =>
                  setCurrentIndex(
                    index
                  )
                }
                className={
                  index ===
                  currentIndex
                    ? "h-2 w-7 rounded-full bg-white transition-all"
                    : "size-2 rounded-full bg-white/45 transition-all hover:bg-white/70"
                }
              />
            )
          )}
        </div>
      )}
    </div>
  )

  if (
    hasButton
  ) {
    const isExternal =
      currentBanner.buttonUrl.startsWith(
        "http"
      )

    if (
      isExternal
    ) {
      return (
        <a
          href={
            currentBanner.buttonUrl
          }
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          {BannerContent}
        </a>
      )
    }

    return (
      <Link
        href={
          currentBanner.buttonUrl
        }
        className="block"
      >
        {BannerContent}
      </Link>
    )
  }

  return BannerContent
}

export default UpgradeBanner