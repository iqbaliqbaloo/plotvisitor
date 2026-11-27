"use client"

import { useState } from "react"
import Link from "next/link"
import { MapPin, Phone, Send, Share2 } from "lucide-react"

import type { Project } from "@/lib/data/projects"
import { formatPriceRangeLacs } from "@/lib/property-utils"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import WhatsappIcon from "@/components/shared/WhatsappIcon"
import PropertyThumbnail from "@/components/portal/properties/PropertyThumbnail"
import GetInTouchDrawer from "@/components/portal/projects/GetInTouchDrawer"

interface ProjectCardProps {
  project: Project
}

const ProjectCard = ({ project }: ProjectCardProps) => {
  const [open, setOpen] = useState(false)
  const [drawerKey, setDrawerKey] = useState(0)

  const digits = project.contactPhone.replace(/[^\d+]/g, "")

  const whatsappNumber = digits.replace("+", "")

  const handleShare = async () => {
    if (typeof navigator === "undefined") return

    const shareUrl = `${window.location.origin}/portal/projects/${project.slug}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: project.title,
          url: shareUrl,
        })
      } catch {
        // User dismissed the native share dialog.
      }

      return
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl)
    }
  }

  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-md transition-colors duration-300 hover:border-gold">
      <Link
        href={`/portal/projects/${project.slug}`}
        className="flex items-start gap-3"
      >
        <PropertyThumbnail
          className="aspect-square w-28 shrink-0 rounded-xl"
          src={project.images[0]}
        />

        <div className="flex flex-1 flex-col gap-1">
          <span className="text-sm font-bold text-gold">
            {formatPriceRangeLacs(
              project.priceMinLacs,
              project.priceMaxLacs
            )}
          </span>

          <h3 className="line-clamp-2 text-sm font-semibold text-foreground">
            {project.title}
          </h3>

          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            {project.location}
          </p>
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleShare}
          aria-label="Share project"
          className="flex-1"
        >
          <Share2 className="size-4" />
        </Button>

        <Sheet
          open={open}
          onOpenChange={(next) => {
            setOpen(next)

            if (next) {
              setDrawerKey((key) => key + 1)
            }
          }}
        >
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="flex-1"
              />
            }
            aria-label="Get more info"
          >
            <Send className="size-4" />
          </SheetTrigger>

          <SheetContent
            side="bottom"
            className="mx-auto max-w-3xl rounded-t-2xl"
          >
            <GetInTouchDrawer
              key={drawerKey}
              projectTitle={project.title}
            />
          </SheetContent>
        </Sheet>

        <Link
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact project on WhatsApp"
          className={cn(
            buttonVariants({
              variant: "outline",
            }),
            "flex-1"
          )}
        >
          <WhatsappIcon className="size-4" />
        </Link>
      </div>

      <Link
        href={`tel:${digits}`}
        aria-label="Call project"
        className={cn(
          buttonVariants(),
          "flex w-full items-center gap-2"
        )}
      >
        <Phone className="size-4" />
        Call
      </Link>
    </div>
  )
}

export default ProjectCard