import Link from "next/link"

import type {
  LucideIcon,
} from "lucide-react"

import {
  ImageIcon,
} from "lucide-react"

import {
  cn,
} from "@/lib/utils"

interface ContentCardProps {
  href: string

  title: string

  date: string

  readTime?: string

  imageUrl?: string

  icon?: LucideIcon

  variant?:
    | "list"
    | "detail"

  className?: string
}

const ContentCard = ({
  href,
  title,
  date,
  readTime,
  imageUrl,
  icon: Icon = ImageIcon,
  variant = "list",
  className,
}: ContentCardProps) => {
  const isDetail =
    variant === "detail"

  const thumbnail = (
    <div
      className={cn(
        "relative aspect-16/10 w-full overflow-hidden bg-linear-to-br from-primary/10 via-muted to-gold/15",
        isDetail
          ? "rounded-2xl"
          : "rounded-t-2xl"
      )}
    >
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={title}
          loading={
            isDetail
              ? "eager"
              : "lazy"
          }
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <Icon className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 text-primary/30" />
      )}

      {!isDetail &&
        imageUrl && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
        )}
    </div>
  )

  if (isDetail) {
    return (
      <div
        className={cn(
          "flex flex-col gap-4",
          className
        )}
      >
        {thumbnail}

        {date && (
          <span className="text-sm text-muted-foreground">
            {date}
          </span>
        )}

        <h1 className="text-2xl font-bold text-foreground md:text-3xl">
          {title}
        </h1>
      </div>
    )
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-lg",
        className
      )}
    >
      {thumbnail}

      <div className="flex flex-1 flex-col gap-3 bg-card p-5">
        <h3 className="line-clamp-2 min-h-[48px] text-base font-bold text-foreground md:text-lg">
          {title ||
            "Untitled"}
        </h3>

        <div className="mt-auto flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1.5">
            {date}

            {readTime && (
              <>
                <span className="size-1 shrink-0 rounded-full bg-muted-foreground/50" />

                <span>
                  {readTime}
                </span>
              </>
            )}
          </span>

          <span className="shrink-0 font-semibold text-primary transition-colors group-hover:underline">
            Read More
          </span>
        </div>
      </div>
    </Link>
  )
}

export default ContentCard