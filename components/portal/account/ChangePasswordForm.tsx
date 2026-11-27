"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
} from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import type * as z from "zod"

import { changePasswordSchema } from "@/schemas/auth-schema"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type ChangePasswordValues = z.infer<
  typeof changePasswordSchema
>

type PasswordFieldName =
  | "currentPassword"
  | "newPassword"
  | "confirmPassword"

const ChangePasswordForm = () => {
  const [passwordVisibility, setPasswordVisibility] =
    useState<Record<PasswordFieldName, boolean>>({
      currentPassword: false,
      newPassword: false,
      confirmPassword: false,
    })

  const [isSuccessful, setIsSuccessful] =
    useState(false)

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  })

  const togglePasswordVisibility = (
    fieldName: PasswordFieldName
  ) => {
    setPasswordVisibility((current) => ({
      ...current,
      [fieldName]: !current[fieldName],
    }))
  }

  const onSubmit = async (
    values: ChangePasswordValues
  ) => {
    setIsSuccessful(false)

    // Replace this temporary delay with the change-password API.
    await new Promise((resolve) =>
      window.setTimeout(resolve, 800)
    )

    console.log({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })

    form.reset()
    setIsSuccessful(true)
  }

  const renderPasswordField = ({
    name,
    label,
    placeholder,
    autoComplete,
  }: {
    name: PasswordFieldName
    label: string
    placeholder: string
    autoComplete:
      | "current-password"
      | "new-password"
  }) => {
    const inputId = `change-password-${name}`

    return (
      <Controller
        name={name}
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={inputId}>
              {label}
            </FieldLabel>

            <div className="relative">
              <Input
                {...field}
                id={inputId}
                type={
                  passwordVisibility[name]
                    ? "text"
                    : "password"
                }
                placeholder={placeholder}
                autoComplete={autoComplete}
                aria-invalid={fieldState.invalid}
                className="pr-12"
                onChange={(event) => {
                  field.onChange(event)
                  setIsSuccessful(false)
                }}
              />

              <button
                type="button"
                onClick={() =>
                  togglePasswordVisibility(name)
                }
                aria-label={
                  passwordVisibility[name]
                    ? `Hide ${label.toLowerCase()}`
                    : `Show ${label.toLowerCase()}`
                }
                className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {passwordVisibility[name] ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>

            {fieldState.invalid && (
              <FieldError
                errors={[fieldState.error]}
              />
            )}
          </Field>
        )}
      />
    )
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
    >
      <FieldGroup>
        {renderPasswordField({
          name: "currentPassword",
          label: "Current Password",
          placeholder: "Enter current password",
          autoComplete: "current-password",
        })}

        {renderPasswordField({
          name: "newPassword",
          label: "New Password",
          placeholder: "Enter new password",
          autoComplete: "new-password",
        })}

        {renderPasswordField({
          name: "confirmPassword",
          label: "Confirm New Password",
          placeholder: "Re-enter new password",
          autoComplete: "new-password",
        })}

        <div className="rounded-xl border border-border bg-muted/40 p-4">
          <div className="flex items-start gap-3">
            <LockKeyhole className="mt-0.5 size-5 shrink-0 text-primary" />

            <div>
              <p className="text-sm font-medium text-foreground">
                Password requirements
              </p>

              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Use at least 8 characters with one
                uppercase letter, one number and one
                special character.
              </p>
            </div>
          </div>
        </div>

        {isSuccessful && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-green-600/30 bg-green-600/10 p-4 text-green-700"
          >
            <CheckCircle2 className="mt-0.5 size-5 shrink-0" />

            <p className="text-sm font-medium">
              Password changed successfully.
            </p>
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting && (
            <Loader2 className="animate-spin" />
          )}

          Change Password
        </Button>
      </FieldGroup>
    </form>
  )
}

export default ChangePasswordForm