"use client"

import { useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CalendarDays, CheckCircle2, Clock, Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import type * as z from "zod"

import { scheduleVisitSchema } from "@/schemas/visit-schema"
import { submitVisitRequest } from "@/lib/firebase/visit-requests"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

type ScheduleVisitValues = z.infer<typeof scheduleVisitSchema>

const formatDateDisplay = (value: string) => {
  if (!value) return null
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

const formatTimeDisplay = (value: string) => {
  if (!value) return null
  const [hours, minutes] = value.split(":").map(Number)
  const date = new Date()
  date.setHours(hours, minutes)
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
}

interface ScheduleVisitDrawerProps {
  dealerName: string
  propertySlug: string
  propertyTitle: string
  propertyLocation: string
  propertyImage: string
}

const ScheduleVisitDrawer = ({
  dealerName,
  propertySlug,
  propertyTitle,
  propertyLocation,
  propertyImage,
}: ScheduleVisitDrawerProps) => {
  const [submitted, setSubmitted] = useState<ScheduleVisitValues | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const form = useForm<ScheduleVisitValues>({
    resolver: zodResolver(scheduleVisitSchema),
    defaultValues: {
      date: "",
      time: "",
      comments: "",
    },
  })

  const dateInputRef = useRef<HTMLInputElement>(null)
  const timeInputRef = useRef<HTMLInputElement>(null)

  const date = useWatch({ control: form.control, name: "date" })
  const time = useWatch({ control: form.control, name: "time" })

  const openPicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    ref.current?.focus()
    ref.current?.showPicker?.()
  }

  const onSubmit = async (values: ScheduleVisitValues) => {
    try {
      setSubmitError(null)

      await submitVisitRequest({
        propertySlug,
        propertyTitle,
        propertyLocation,
        propertyImage,
        requestedDate: values.date,
        requestedTime: values.time,
        submittedDate: new Date().toISOString(),
        status: "Pending",
      })

      setSubmitted(values)
    } catch (error) {
      console.error(
        "ScheduleVisitDrawer: failed to submit visit request",
        error
      )
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to submit the visit request right now."
      )
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-6 text-success" />
        </div>
        <h2 className="text-lg font-bold text-foreground">
          Visit Request Sent
        </h2>
        <p className="text-sm text-muted-foreground">
          {dealerName} will confirm your visit for{" "}
          {formatDateDisplay(submitted.date)} at{" "}
          {formatTimeDisplay(submitted.time)}.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="p-4">
      <FieldGroup>
        <div className="flex flex-col gap-1">
          <SheetTitle className="text-lg font-bold">Schedule a Visit</SheetTitle>
          <SheetDescription>
            Pick a preferred date and time, then add any notes for the seller.
          </SheetDescription>
        </div>

        {submitError && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Controller
            name="date"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <button
                  type="button"
                  onClick={() => openPicker(dateInputRef)}
                  className="relative flex w-full flex-col items-start gap-1.5 rounded-xl border border-border p-3 text-left transition-colors hover:border-gold group-data-[invalid=true]/field:border-destructive"
                >
                  <CalendarDays className="size-5 text-foreground" />
                  <span className="text-xs text-muted-foreground">Date</span>
                  <span className="text-sm font-semibold text-foreground">
                    {formatDateDisplay(field.value) ?? "Select date"}
                  </span>
                  <input
                    ref={dateInputRef}
                    type="date"
                    value={field.value}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                    className="sr-only"
                  />
                </button>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="time"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <button
                  type="button"
                  onClick={() => openPicker(timeInputRef)}
                  className="relative flex w-full flex-col items-start gap-1.5 rounded-xl border border-border p-3 text-left transition-colors hover:border-gold group-data-[invalid=true]/field:border-destructive"
                >
                  <Clock className="size-5 text-foreground" />
                  <span className="text-xs text-muted-foreground">Time</span>
                  <span className="text-sm font-semibold text-foreground">
                    {formatTimeDisplay(field.value) ?? "Select time"}
                  </span>
                  <input
                    ref={timeInputRef}
                    type="time"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                    className="sr-only"
                  />
                </button>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </div>

        <Controller
          name="comments"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="visit-comments">Comments</FieldLabel>
              <Textarea
                {...field}
                id="visit-comments"
                aria-invalid={fieldState.invalid}
                placeholder="Add anything the seller should know"
                className="min-h-28 resize-none"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <button
          type="submit"
          disabled={!date || !time || form.formState.isSubmitting}
          className={cn(buttonVariants(), "w-full")}
        >
          {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
          Submit Request
        </button>
      </FieldGroup>
    </form>
  )
}

export default ScheduleVisitDrawer
