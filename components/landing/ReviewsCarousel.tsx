"use client"

import { ChevronLeft, ChevronRight, Star } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

const reviews = [
  {
    name: "Ahmed Raza",
    role: "Property Buyer",
    review:
      "I found a property that matched my requirements without wasting weeks contacting random dealers. The entire process felt much more transparent.",
  },
  {
    name: "Sara Khan",
    role: "Investor",
    review:
      "The verified listings and easy visit scheduling made property research much easier. I could shortlist properties and move quickly.",
  },
  {
    name: "Bilal Hussain",
    role: "Property Dealer",
    review:
      "PlotVisitor helps serious buyers connect with verified dealers. It gives both sides more confidence before starting a conversation.",
  },
  {
    name: "Hassan Ali",
    role: "Property Buyer",
    review:
      "Being able to see clear information, save properties and request visits from one place made the whole experience much easier.",
  },
  {
    name: "Ayesha Malik",
    role: "Investor",
    review:
      "I liked how straightforward the platform felt. Verified information and direct communication are exactly what property buyers need.",
  },
]

const ReviewsCarousel = () => {
  const [index, setIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(3)

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth < 768) {
        setItemsPerView(1)
        return
      }

      if (window.innerWidth < 1024) {
        setItemsPerView(2)
        return
      }

      setItemsPerView(3)
    }

    updateItemsPerView()

    window.addEventListener("resize", updateItemsPerView)

    return () => {
      window.removeEventListener("resize", updateItemsPerView)
    }
  }, [])

  const maxIndex = Math.max(reviews.length - itemsPerView, 0)
  const displayedIndex = Math.min(index, maxIndex)

  const next = () => {
    setIndex((current) => (current >= maxIndex ? 0 : current + 1))
  }

  const previous = () => {
    setIndex((current) => (current <= 0 ? maxIndex : current - 1))
  }

  useEffect(() => {
    if (maxIndex <= 0) {
      return
    }

    const timer = window.setInterval(() => {
      setIndex((current) => {
        if (current >= maxIndex) {
          return 0
        }

        return current + 1
      })
    }, 3000)

    return () => {
      window.clearInterval(timer)
    }
  }, [maxIndex])

  const slideWidth = useMemo(() => {
    return 100 / itemsPerView
  }, [itemsPerView])

  return (
    <section className="w-full bg-gradient-to-b from-[#FFF8E5] via-[#FAFAF8] to-[#F5F7FA] py-16 md:py-10">
      <div className="mx-auto w-full px-5 sm:px-8 md:px-[7vw] lg:px-[9vw]">
        <div className="flex flex-col gap-10">
          {/* HEADING */}
          <div className="text-center">
            <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-gold uppercase">
              What Our Users Say
            </p>

            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Real Experiences, Real People
            </h2>
          </div>

          {/* CAROUSEL */}
          <div className="relative px-7 sm:px-10 md:px-12">
            {/* LEFT ARROW */}
            {maxIndex > 0 && (
              <button
                type="button"
                onClick={previous}
                aria-label="Previous reviews"
                className="absolute top-1/2 left-0 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-lg transition-all duration-300 hover:scale-105 hover:bg-muted md:size-11"
              >
                <ChevronLeft className="size-5" />
              </button>
            )}

            {/* CAROUSEL WINDOW */}
            <div className="overflow-hidden">
              <div
                className="flex items-stretch transition-transform duration-700 ease-in-out"
                style={{
                  transform: `translateX(-${displayedIndex * slideWidth}%)`,
                }}
              >
                {reviews.map((review) => (
                  <div
                    key={review.name}
                    className="flex shrink-0 px-2.5"
                    style={{
                      width: `${slideWidth}%`,
                    }}
                  >
                    <article className="flex min-h-[320px] w-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                      {/* STARS */}
                      <div className="mb-4 flex items-center gap-1 text-gold">
                        {Array.from({ length: 5 }).map((_, star) => (
                          <Star
                            key={star}
                            className="size-4 fill-current"
                          />
                        ))}
                      </div>

                      {/* REVIEW */}
                      <p className="flex-1 text-sm leading-7 text-muted-foreground">
                        â€œ{review.review}â€
                      </p>

                      {/* USER */}
                      <div className="mt-5 border-t border-border pt-4">
                        <p className="font-semibold text-foreground">
                          {review.name}
                        </p>

                        <p className="text-sm text-muted-foreground">
                          {review.role}
                        </p>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT ARROW */}
            {maxIndex > 0 && (
              <button
                type="button"
                onClick={next}
                aria-label="Next reviews"
                className="absolute top-1/2 right-0 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background shadow-lg transition-all duration-300 hover:scale-105 hover:bg-muted md:size-11"
              >
                <ChevronRight className="size-5" />
              </button>
            )}
          </div>

          {/* DOTS */}
          {maxIndex > 0 && (
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: maxIndex + 1 }).map((_, dotIndex) => (
                <button
                  key={dotIndex}
                  type="button"
                  aria-label={`Go to review slide ${dotIndex + 1}`}
                  onClick={() => setIndex(dotIndex)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    displayedIndex === dotIndex
                      ? "w-7 bg-gold"
                      : "w-2.5 bg-border"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default ReviewsCarousel

