"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Headset, Loader2, Send } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import type * as z from "zod"

import { getInTouchSchema } from "@/schemas/contact-schema"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

type GetInTouchValues = z.infer<typeof getInTouchSchema>

interface GetInTouchDrawerProps {
  projectTitle: string
}

const GetInTouchDrawer = ({ projectTitle }: GetInTouchDrawerProps) => {
  const [submitted, setSubmitted] = useState(false)

  const form = useForm<GetInTouchValues>({
    resolver: zodResolver(getInTouchSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
    },
  })

  const onSubmit = async (values: GetInTouchValues) => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    console.log(values)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-6 text-success" />
        </div>
        <h2 className="text-lg font-bold text-foreground">
          Request Received
        </h2>
        <p className="text-sm text-muted-foreground">
          Thanks for your interest in {projectTitle}. Our team will contact
          you shortly.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="p-4">
      <FieldGroup>
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Headset className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <SheetTitle className="text-lg font-bold">
              Get in Touch
            </SheetTitle>
            <SheetDescription>
              Share your details and we will contact you soon.
            </SheetDescription>
          </div>
        </div>

        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="contact-name">
                Your Name{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                {...field}
                id="contact-name"
                aria-invalid={fieldState.invalid}
                placeholder="Ahmed Khan"
                autoComplete="name"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="contact-phone">
                Phone Number <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                {...field}
                id="contact-phone"
                type="tel"
                aria-invalid={fieldState.invalid}
                placeholder="03XX XXXXXXX"
                autoComplete="tel"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="contact-email">
                Email Address{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                {...field}
                id="contact-email"
                type="email"
                aria-invalid={fieldState.invalid}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="message"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="contact-message">
                Message{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                {...field}
                id="contact-message"
                aria-invalid={fieldState.invalid}
                placeholder="Add anything you'd like us to know"
                className="min-h-24 resize-none"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className={cn(buttonVariants(), "w-full gap-2")}
        >
          {form.formState.isSubmitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Request Call
        </button>
      </FieldGroup>
    </form>
  )
}

export default GetInTouchDrawer
