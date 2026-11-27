"use client"

import { useEffect, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Loader2 } from "lucide-react"
import { onAuthStateChanged } from "firebase/auth"
import { Controller, useForm } from "react-hook-form"
import type * as z from "zod"

import { saveSupportRequest } from "@/lib/firebase/support-requests"
import { firebaseAuth } from "@/lib/firebase/client"
import { supportRequestSchema } from "@/schemas/support-schema"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

type SupportRequestValues = z.infer<
  typeof supportRequestSchema
>

const subjectOptions = [
  {
    value: "general-inquiry",
    label: "General Inquiry",
  },
  {
    value: "account",
    label: "Account",
  },
  {
    value: "property-listing",
    label: "Property Listing",
  },
  {
    value: "dealer",
    label: "Dealer",
  },
  {
    value: "visit-request",
    label: "Visit Request",
  },
  {
    value: "subscription",
    label: "Subscription",
  },
  {
    value: "payment",
    label: "Payment",
  },
  {
    value: "technical-issue",
    label: "Technical Issue",
  },
  {
    value: "other",
    label: "Other",
  },
] as const

const SupportRequestForm = () => {
  const [submitted, setSubmitted] = useState(false)
  const [authResolved, setAuthResolved] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      setAuthResolved(true)

      if (!user) {
        setSubmitError(
          "You must be signed in to submit a support request."
        )
      }
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const form = useForm<SupportRequestValues>({
    resolver: zodResolver(supportRequestSchema),
    defaultValues: {
      phone: "",
      name: "",
      email: "",
      subject: "general-inquiry",
      message: "",
      requestType: "complaint",
    },
  })

  const onSubmit = async (
    values: SupportRequestValues
  ) => {
    if (!firebaseAuth.currentUser?.uid) {
      setSubmitError(
        "You must be signed in to submit a support request."
      )
      return
    }

    try {
      setSubmitError(null)
      await saveSupportRequest(values)
      setSubmitted(true)
    } catch (error) {
      console.error(
        "SupportRequestForm: failed to persist support request",
        error
      )
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to submit the request right now."
      )
    }
  }

  if (!authResolved) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Loading account state...
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-6 text-success" />
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold text-foreground">
            Request Submitted
          </h2>

          <p className="max-w-md text-sm text-muted-foreground">
            Your support request has been received. You can
            review its current status from My Complaints.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => {
            form.reset()
            setSubmitted(false)
          }}
        >
          Submit Another Request
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      {submitError && (
        <div className="mb-4 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {submitError}
        </div>
      )}

      <FieldGroup className="gap-4 sm:gap-6">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
          <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-1">
              <h2 className="text-lg font-bold text-foreground">
                Your Details
              </h2>

              <p className="text-sm text-muted-foreground">
                All fields below are required.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <Controller
                name="phone"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="support-phone">
                      Phone{" "}
                      <span className="text-destructive">
                        *
                      </span>
                    </FieldLabel>

                    <Input
                      {...field}
                      id="support-phone"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={11}
                      aria-invalid={fieldState.invalid}
                      placeholder="03XXXXXXXXX"
                      autoComplete="tel"
                      className="h-12 rounded-xl bg-secondary/50 px-4"
                      onChange={(event) => {
                        const value =
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 11)

                        field.onChange(value)
                      }}
                    />

                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="support-name">
                      Name{" "}
                      <span className="text-destructive">
                        *
                      </span>
                    </FieldLabel>

                    <Input
                      {...field}
                      id="support-name"
                      maxLength={50}
                      aria-invalid={fieldState.invalid}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="h-12 rounded-xl bg-secondary/50 px-4"
                      onChange={(event) => {
                        const value =
                          event.target.value
                            .replace(
                              /[^\p{L}\s]/gu,
                              ""
                            )
                            .replace(/\s{2,}/g, " ")
                            .slice(0, 50)

                        field.onChange(value)
                      }}
                    />

                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="support-email">
                      Email{" "}
                      <span className="text-destructive">
                        *
                      </span>
                    </FieldLabel>

                    <Input
                      {...field}
                      id="support-email"
                      type="email"
                      maxLength={254}
                      aria-invalid={fieldState.invalid}
                      placeholder="you@example.com"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="h-12 rounded-xl bg-secondary/50 px-4"
                    />

                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-1">
              <h2 className="text-lg font-bold text-foreground">
                Request Details
              </h2>

              <p className="text-sm text-muted-foreground">
                Tell us what happened so we can help
                faster.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              <Controller
                name="subject"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="support-subject">
                      Subject{" "}
                      <span className="text-destructive">
                        *
                      </span>
                    </FieldLabel>

                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger
                        id="support-subject"
                        aria-invalid={
                          fieldState.invalid
                        }
                        className="h-12 w-full rounded-xl bg-secondary/50 px-4"
                      >
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>

                      <SelectContent>
                        {subjectOptions.map(
                          (option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="message"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel htmlFor="support-message">
                      Message{" "}
                      <span className="text-destructive">
                        *
                      </span>
                    </FieldLabel>

                    <Textarea
                      {...field}
                      id="support-message"
                      maxLength={1000}
                      aria-invalid={fieldState.invalid}
                      placeholder="Describe your complaint or feedback"
                      className="min-h-36 resize-none rounded-xl bg-secondary/50 px-4 py-3"
                    />

                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {fieldState.invalid && (
                          <FieldError
                            errors={[
                              fieldState.error,
                            ]}
                          />
                        )}
                      </div>

                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {field.value.length}/1000
                      </span>
                    </div>
                  </Field>
                )}
              />

              <Controller
                name="requestType"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                  >
                    <FieldLabel>
                      Request Type
                    </FieldLabel>

                    <div className="overflow-hidden rounded-xl bg-secondary/50">
                      <label className="flex cursor-pointer items-center gap-4 border-b border-border px-4 py-3 transition-colors hover:bg-secondary">
                        <input
                          type="radio"
                          name={field.name}
                          value="complaint"
                          checked={
                            field.value === "complaint"
                          }
                          onChange={() =>
                            field.onChange(
                              "complaint"
                            )
                          }
                          onBlur={field.onBlur}
                          className="sr-only"
                        />

                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                            field.value ===
                              "complaint"
                              ? "border-gold"
                              : "border-muted-foreground"
                          )}
                        >
                          {field.value ===
                            "complaint" && (
                            <span className="size-2.5 rounded-full bg-gold" />
                          )}
                        </span>

                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-foreground">
                            Complaint
                          </span>

                          <span className="text-sm text-muted-foreground">
                            Report an issue that needs
                            admin attention.
                          </span>
                        </span>
                      </label>

                      <label className="flex cursor-pointer items-center gap-4 px-4 py-3 transition-colors hover:bg-secondary">
                        <input
                          type="radio"
                          name={field.name}
                          value="feedback"
                          checked={
                            field.value === "feedback"
                          }
                          onChange={() =>
                            field.onChange("feedback")
                          }
                          onBlur={field.onBlur}
                          className="sr-only"
                        />

                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                            field.value === "feedback"
                              ? "border-gold"
                              : "border-muted-foreground"
                          )}
                        >
                          {field.value ===
                            "feedback" && (
                            <span className="size-2.5 rounded-full bg-gold" />
                          )}
                        </span>

                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-foreground">
                            Feedback
                          </span>

                          <span className="text-sm text-muted-foreground">
                            Share suggestions or general
                            feedback about the platform.
                          </span>
                        </span>
                      </label>
                    </div>

                    {fieldState.invalid && (
                      <FieldError
                        errors={[fieldState.error]}
                      />
                    )}
                  </Field>
                )}
              />
            </div>
          </section>
        </div>

        <Button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="h-11 w-full rounded-full"
        >
          {form.formState.isSubmitting && (
            <Loader2 className="animate-spin" />
          )}

          Submit Request
        </Button>
      </FieldGroup>
    </form>
  )
}

export default SupportRequestForm