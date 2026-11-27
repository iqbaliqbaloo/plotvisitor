"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import type * as z from "zod"

import { sendResetPasswordEmail } from "@/lib/firebase/auth"
import { forgotSchema } from "@/schemas/auth-schema"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type ForgotValues = z.infer<typeof forgotSchema>

const ForgotPasswordForm = () => {
  const [submittedEmail, setSubmittedEmail] =
    useState<string | null>(null)

  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: {
      email: "",
    },
  })

  const onSubmit = async (values: ForgotValues) => {
    try {
      const email = values.email.trim()

      await sendResetPasswordEmail(email)

      setSubmittedEmail(email)
    } catch (error) {
      console.error(error)

      form.setError("root", {
        message:
          "Unable to send the reset email. Please try again.",
      })
    }
  }

  if (submittedEmail) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="size-6 text-success" />
        </div>

        <p className="text-sm text-muted-foreground">
          If an account exists for{" "}
          <span className="font-medium text-foreground">
            {submittedEmail}
          </span>
          , we&apos;ve sent instructions to reset the password.
        </p>
      </div>
    )
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="forgot-email">
                Email
              </FieldLabel>

              <Input
                {...field}
                id="forgot-email"
                type="email"
                aria-invalid={fieldState.invalid}
                placeholder="you@example.com"
                autoComplete="email"
              />

              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {form.formState.errors.root && (
          <FieldError
            errors={[form.formState.errors.root]}
          />
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting && (
            <Loader2 className="animate-spin" />
          )}
          Send Reset Link
        </Button>
      </FieldGroup>
    </form>
  )
}

export default ForgotPasswordForm