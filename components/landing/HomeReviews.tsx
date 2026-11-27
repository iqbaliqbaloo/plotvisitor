"use client"

import { motion } from "motion/react"
import { MapPin, Quote, Star } from "lucide-react"

const reviews = [
  {
    name: "Property Buyer",
    location: "Lahore",
    review:
      "Property search feels much easier when listings and location details are available clearly in one place.",
  },
  {
    name: "Home Seeker",
    location: "Islamabad",
    review:
      "Exploring different properties and comparing options feels simple and well organized.",
  },
  {
    name: "Plot Buyer",
    location: "Faisalabad",
    review:
      "Finding plots across different locations is straightforward and saves a lot of time during research.",
  },
  {
    name: "Property Explorer",
    location: "Rawalpindi",
    review:
      "The platform makes it easier to explore listings and understand property details before making contact.",
  },
  {
    name: "Home Buyer",
    location: "Karachi",
    review:
      "A clean and useful experience for discovering properties without jumping between different platforms.",
  },
  {
    name: "Property Seeker",
    location: "Lahore",
    review:
      "Searching by property type and location makes it much easier to narrow down the options that matter.",
  },
  {
    name: "Plot Seeker",
    location: "Islamabad",
    review:
      "The property discovery process feels cleaner, faster and much easier to understand.",
  },
  {
    name: "Property Buyer",
    location: "Rawalpindi",
    review:
      "Having listings, locations and useful property information together makes research much more convenient.",
  },
]

const firstRow = reviews.slice(0, 4)
const secondRow = reviews.slice(4)

type Review = (typeof reviews)[number]

function ReviewCard({ review }: { review: Review }) {
  return (
    <motion.article
      whileHover={{
        y: -6,
        scale: 1.015,
      }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
      }}
      className="group relative w-[285px] shrink-0 overflow-hidden rounded-[20px] border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] transition-shadow hover:border-gold/40 hover:shadow-[0_18px_45px_rgba(15,23,42,0.10)] min-[390px]:w-[310px] sm:w-[350px] sm:rounded-[24px] sm:p-6 lg:w-[390px]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-1 text-gold">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="size-3.5 fill-current sm:size-4"
            />
          ))}
        </div>

        <Quote className="size-6 shrink-0 text-slate-200 transition-colors duration-300 group-hover:text-gold/40 sm:size-7" />
      </div>

      <p className="mt-5 min-h-[88px] text-[12px] leading-6 text-slate-600 sm:min-h-[96px] sm:text-[13px] sm:leading-6">
        &ldquo;{review.review}&rdquo;
      </p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/20 bg-gold/10 text-[10px] font-black text-[#806000] sm:size-10 sm:text-xs">
            {review.name
              .split(" ")
              .map((word) => word[0])
              .join("")
              .slice(0, 2)}
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 sm:text-[13px]">
              {review.name}
            </p>

            <div className="mt-1 flex items-center gap-1 text-[9px] text-slate-600 sm:text-[10px]">
              <MapPin className="size-3 shrink-0 text-gold" />
              {review.location}, Pakistan
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

function ReviewRow({
  reviews,
  reverse = false,
  duration,
}: {
  reviews: Review[]
  reverse?: boolean
  duration: number
}) {
  const repeatedReviews = [...reviews, ...reviews, ...reviews]

  return (
    <div className="group/row flex overflow-hidden py-2">
      <motion.div
        className="flex w-max gap-3 pr-3 sm:gap-4 sm:pr-4"
        animate={{
          x: reverse
            ? ["-33.333333%", "0%"]
            : ["0%", "-33.333333%"],
        }}
        transition={{
          x: {
            duration,
            repeat: Infinity,
            repeatType: "loop",
            ease: "linear",
          },
        }}
      >
        {repeatedReviews.map((review, index) => (
          <ReviewCard
            key={`${review.name}-${review.location}-${index}`}
            review={review}
          />
        ))}
      </motion.div>
    </div>
  )
}

const HomeReviews = () => {
  return (
    <section
      id="reviews"
      className="relative overflow-hidden bg-white py-12 sm:py-16 md:py-10"
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 min-[390px]:px-5 sm:px-8 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: 0.6,
          }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold sm:text-[11px]">
            Customer Reviews
          </p>

          <h2 className="mt-2 text-[28px] font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
            What Our Users Say
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-[13px] leading-6 text-slate-500 sm:text-sm md:text-base">
            Experiences shared by people exploring property with
            PlotVisitor.
          </p>

          <div className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-[#f8fafc] px-3 py-2 sm:px-4">
            <div className="flex gap-0.5 text-gold">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="size-3.5 fill-current"
                />
              ))}
            </div>

            <span className="h-3 w-px bg-slate-200" />

            <span className="text-[10px] font-semibold text-slate-500">
              User Experiences
            </span>
          </div>
        </motion.div>
      </div>

      {/* REVIEWS */}
      <div className="relative mt-8 sm:mt-10">
        {/* edge fades */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-white to-transparent sm:w-20 lg:w-32" />

        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-white to-transparent sm:w-20 lg:w-32" />

        <div className="space-y-1 sm:space-y-2">
          <ReviewRow
            reviews={firstRow}
            duration={34}
          />

          <ReviewRow
            reviews={secondRow}
            reverse
            duration={38}
          />
        </div>
      </div>
    </section>
  )
}

export default HomeReviews

