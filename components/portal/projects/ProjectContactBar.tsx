"use client"

import { useState } from "react"
import Link from "next/link"
import { Phone, Send } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import WhatsappIcon from "@/components/shared/WhatsappIcon"
import GetInTouchDrawer from "@/components/portal/projects/GetInTouchDrawer"

interface ProjectContactBarProps {
  phone: string
  projectTitle: string
}

const ProjectContactBar = ({ phone, projectTitle }: ProjectContactBarProps) => {
  const [open, setOpen] = useState(false)
  const [drawerKey, setDrawerKey] = useState(0)
  const digits = phone.replace(/[^\d+]/g, "")

  return (
    <div className="sticky bottom-0 z-10 flex w-full items-center gap-2 rounded-xl border border-border bg-card p-3">
      <Sheet
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setDrawerKey((key) => key + 1)
        }}
      >
        <SheetTrigger
          aria-label="Get more info"
          className={cn(buttonVariants({ variant: "outline" }), "size-11 shrink-0 rounded-full p-0")}
        >
          <Send className="size-4" />
        </SheetTrigger>
        <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-2xl">
          <GetInTouchDrawer key={drawerKey} projectTitle={projectTitle} />
        </SheetContent>
      </Sheet>

      <Link
        href={`tel:${digits}`}
        className={cn(buttonVariants(), "flex-1 gap-2 rounded-full")}
      >
        <Phone className="size-4" />
        Call
      </Link>

      <Link
        href={`https://wa.me/${digits.replace("+", "")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact on WhatsApp"
        className={cn(buttonVariants({ variant: "outline" }), "size-11 shrink-0 rounded-full p-0")}
      >
        <WhatsappIcon className="size-4" />
      </Link>
    </div>
  )
}

export default ProjectContactBar
