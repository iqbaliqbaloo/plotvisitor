"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import type { Control, FieldValues, Path } from "react-hook-form"
import { Controller } from "react-hook-form"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

interface PasswordFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>
  name: Path<TFieldValues>
  label?: string
  placeholder?: string
  autoComplete?: string
  footer?: ReactNode
}

function PasswordField<TFieldValues extends FieldValues>({
  control,
  name,
  label = "Password",
  placeholder = "Enter your password",
  autoComplete = "current-password",
  footer,
}: PasswordFieldProps<TFieldValues>) {
  const [visible, setVisible] = useState(false)

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`auth-${name}`}>{label}</FieldLabel>
          <InputGroup>
            <InputGroupInput
              {...field}
              id={`auth-${name}`}
              type={visible ? "text" : "password"}
              aria-invalid={fieldState.invalid}
              placeholder={placeholder}
              autoComplete={autoComplete}
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size="icon-xs"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible((prev) => !prev)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          {footer}
        </Field>
      )}
    />
  )
}

export default PasswordField
