"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import type * as z from "zod"

import { signInWithEmail } from "@/lib/firebase/auth"
import { signInSchema } from "@/schemas/auth-schema"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import PasswordField from "@/components/auth/PasswordField"
import PhoneLoginForm from "@/components/auth/PhoneLoginForm"
import { useState } from "react"

type LoginValues = z.infer<typeof signInSchema>

const LoginForm = () => {
  const router = useRouter()
  const [mode, setMode] = useState<"email" | "phone">("email")

  const form = useForm<LoginValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const onSubmit = async (values: LoginValues) => {
    try {
      await signInWithEmail(
        values.email.trim(),
        values.password
      )

      router.push("/portal/properties")
    } catch (error) {
      console.error(error)

      form.setError("root", {
        message: "Invalid email or password.",
      })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
        <button type="button" onClick={() => setMode("email")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "email" ? "bg-background shadow-sm" : "text-muted-foreground"}`}>Email</button>
        <button type="button" onClick={() => setMode("phone")} className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "phone" ? "bg-background shadow-sm" : "text-muted-foreground"}`}>Phone</button>
      </div>
      {mode === "phone" ? <PhoneLoginForm /> : (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="login-email">
                Email
              </FieldLabel>

              <Input
                {...field}
                id="login-email"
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

        <div className="flex flex-col gap-2">
          <PasswordField
            control={form.control}
            name="password"
          />

          <Link
            href="/auth/forgot-password"
            className="self-end text-sm font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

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
          Log In
        </Button>
      </FieldGroup>
    </form>
      )}
    </div>
  )
}

export default LoginForm