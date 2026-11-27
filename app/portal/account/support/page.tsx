import Link from "next/link"
import { ClipboardList, Headphones, MessageCircle } from "lucide-react"

import SupportRequestForm from "./SupportRequestForm"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const SupportPage = () => {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
     <section className="overflow-hidden rounded-2xl bg-linear-to-br from-primary via-primary to-gold p-5 text-primary-foreground sm:p-6">
  <div className="flex flex-col gap-5">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex max-w-3xl flex-col gap-4">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary-foreground/15">
          <Headphones className="size-5" />
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold">
            We are here to help
          </h1>

          <p className="max-w-2xl text-sm leading-6 text-primary-foreground/85">
            Share a complaint or feedback request and our team will review it.
            You can track every submission from My Complaints.
          </p>
        </div>
      </div>

      <Link
        href="/portal/account/complaints"
        className={cn(
          buttonVariants({
            variant: "secondary",
          }),
          "w-full shrink-0 gap-2 sm:w-auto"
        )}
      >
        <ClipboardList className="size-4" />
        My Complaints
      </Link>
    </div>
  </div>
</section>

      <SupportRequestForm />

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
              <MessageCircle className="size-5" />
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-lg font-bold text-foreground">
                Need Extra Help?
              </h2>
              <p className="text-sm text-muted-foreground">
                Want to chat with our assistant? Get started right away.
              </p>
            </div>
          </div>

          <Link
            href="/portal/ai-assistant"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "w-full shrink-0 sm:w-auto"
            )}
          >
            Get Started
          </Link>
        </div>
      </section>
    </div>
  )
}

export default SupportPage