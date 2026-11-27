"use client"

import {
  useRouter,
} from "next/navigation"

import { useState } from "react"
import {requestSignupOtp, verifySignupOtp, claimSignupOtp} from "@/lib/firebase/functions"

import {
  zodResolver,
} from "@hookform/resolvers/zod"

import {
  updateProfile,
} from "firebase/auth"

import {
  Loader2,
} from "lucide-react"

import {
  Controller,
  useForm,
  useWatch,
} from "react-hook-form"

import type * as z from "zod"

import {
  logOut,
  signUpWithEmail,
} from "@/lib/firebase/auth"

import {
  createInitialUserProfile,
} from "@/lib/firebase/profile"

import {
  signUpSchema,
} from "@/schemas/auth-schema"

import {
  Button,
} from "@/components/ui/button"

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"

import {
  Input,
} from "@/components/ui/input"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import PasswordChecklist from "@/components/auth/PasswordChecklist"
import PasswordField from "@/components/auth/PasswordField"

type SignupValues =
  z.infer<
    typeof signUpSchema
  >

const SignupForm = () => {
  const router =
    useRouter()

  const form =
    useForm<SignupValues>({
      resolver:
        zodResolver(
          signUpSchema
        ),

      defaultValues: {
        fullName: "",
        email: "",
        countryCode: "+92",
        phone: "",
        password: "",
        referralCode: "",
      },
    })

  const password =
    useWatch({
      control:
        form.control,

      name:
        "password",
    })

  const { errors } =
    form.formState

  const [otpCode, setOtpCode] = useState("")
  const [otpToken, setOtpToken] = useState("")
  const [otpGrant, setOtpGrant] = useState("")
  const [verifiedEmail, setVerifiedEmail] = useState("")
  const [emailVerified, setEmailVerified] = useState(false)
  const [otpMessage, setOtpMessage] = useState("")
  const [otpBusy, setOtpBusy] = useState(false)



  const sendEmailOtp = async () => {
    const email = form.getValues("email").trim().toLowerCase()
    if (!email) return setOtpMessage("Enter your email first.")
    try {
      setOtpBusy(true); setOtpMessage(""); setOtpGrant(""); setEmailVerified(false)
      const data = await requestSignupOtp(email)
      if (form.getValues("email").trim().toLowerCase() !== email) return
      setOtpToken(data.challengeId); setOtpMessage("Verification code sent to your email.")
    } catch (error) { setOtpMessage(error instanceof Error ? error.message : "Unable to send code.") } finally { setOtpBusy(false) }
  }

  const verifyEmailOtp = async () => {
    const email = form.getValues("email").trim().toLowerCase()
    try {
      setOtpBusy(true); setOtpGrant(""); setEmailVerified(false)
      const data = await verifySignupOtp(email, otpToken, otpCode)
      if (form.getValues("email").trim().toLowerCase() !== email) return
      if (!data.verified || !data.grant) throw new Error("Verification failed.")
      setOtpGrant(data.grant); setVerifiedEmail(email); setEmailVerified(true); setOtpMessage("Email verified successfully.")
    } catch (error) { setOtpMessage(error instanceof Error ? error.message : "Verification failed.") } finally { setOtpBusy(false) }
  }

  const onSubmit =
    async (
      values: SignupValues
    ) => {
      try {
        if (!emailVerified || !otpGrant || verifiedEmail !== values.email.trim().toLowerCase()) {
          form.setError("root", { message: "Please verify your email with the code before creating your account." })
          return
        }

        /*
         * 1. Create Firebase Auth account
         */
        const credential =
          await signUpWithEmail(
            values.email.trim(),
            values.password
          )

        /*
         * 2. Set Firebase Auth display name
         */
        await updateProfile(
          credential.user,
          {
            displayName:
              values.fullName.trim(),
          }
        )

        /*
         * 3. Create users/{uid}
         * immediately.
         *
         * A unique referral code
         * is also generated here.
         *
         * If the user entered
         * somebody else's referral
         * code it is saved as
         * referredByCode.
         */
        await createInitialUserProfile({
          uid:
            credential.user.uid,

          fullName:
            values.fullName,

          email:
            values.email,

          phone:
            `${values.countryCode}${values.phone}`,

          referredByCode:
            values.referralCode,
        })

        /*
         * Firebase automatically logs
         * the user in after signup.
         *
         * PlotVisitor required flow:
         *
         * Signup
         * -> Account Created
         * -> Logout
         * -> Login page
         */
        const claim = await claimSignupOtp(otpGrant)
        if (!claim.verified) throw new Error("Unable to finalize email verification.")
        await logOut()

        router.replace(
          "/auth"
        )

        router.refresh()
      } catch (error) {
        console.error(
          "Signup failed:",
          error
        )

        const code = (error as { code?: string })?.code
        const message = code === "auth/email-already-in-use"
          ? "An account already exists with this email. Please sign in or reset your password."
          : code === "auth/invalid-email"
          ? "Please enter a valid email address."
          : code === "auth/weak-password"
          ? "Your password is too weak. Please choose a stronger password."
          : code === "auth/operation-not-allowed"
          ? "Email signup is currently disabled. Please contact support."
          : code === "auth/network-request-failed"
          ? "Network connection failed. Please check your connection and try again."
          : code === "permission-denied" || code === "firestore/permission-denied"
          ? "Your account was created, but profile setup was denied. Please contact support."
          : error instanceof Error && !/firebase|api.key|credential/i.test(error.message)
          ? error.message
          : "Unable to complete signup. Please try again or contact support."
        form.setError("root", { message })
      }
    }

  return (
    <form
      onSubmit={
        form.handleSubmit(
          onSubmit
        )
      }
      noValidate
    >
      <FieldGroup>

        {/* FULL NAME */}

        <Controller
          name="fullName"
          control={
            form.control
          }
          render={({
            field,
            fieldState,
          }) => (
            <Field
              data-invalid={
                fieldState.invalid
              }
            >
              <FieldLabel htmlFor="signup-fullName">
                Full Name
              </FieldLabel>

              <Input
                {...field}
                id="signup-fullName"
                aria-invalid={
                  fieldState.invalid
                }
                placeholder="Ahmed Khan"
                autoComplete="name"
              />

              {fieldState.invalid && (
                <FieldError
                  errors={[
                    fieldState.error,
                  ]}
                />
              )}
            </Field>
          )}
        />

        {/* EMAIL */}

        <Controller
          name="email"
          control={
            form.control
          }
          render={({
            field,
            fieldState,
          }) => (
            <Field
              data-invalid={
                fieldState.invalid
              }
            >
              <FieldLabel htmlFor="signup-email">
                Email
              </FieldLabel>

              <Input
                {...field}
                id="signup-email"
                onChange={(event) => {
                  if (event.target.value !== field.value) {
                    setOtpToken("")
                    setOtpGrant("")
                    setVerifiedEmail("")
                    setOtpCode("")
                    setEmailVerified(false)
                    setOtpMessage("")
                  }
                  field.onChange(event)
                }}
                type="email"
                aria-invalid={
                  fieldState.invalid
                }
                placeholder="you@example.com"
                autoComplete="email"
              />

              {fieldState.invalid && (
                <FieldError
                  errors={[
                    fieldState.error,
                  ]}
                />
              )}
            </Field>
          )}
        />

        <div className="rounded-xl border border-border bg-muted/20 p-3">
          <div className="flex gap-2">
            <Input value={otpCode} onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit email code" inputMode="numeric" autoComplete="one-time-code" disabled={!otpToken || emailVerified} />
            {!otpToken ? (
              <Button type="button" variant="outline" disabled={otpBusy} onClick={() => void sendEmailOtp()}>Send Code</Button>
            ) : (
              <Button type="button" variant="outline" disabled={otpBusy || emailVerified} onClick={() => void verifyEmailOtp()}>{emailVerified ? "Verified" : "Verify"}</Button>
            )}
          </div>
          {otpToken && !emailVerified && <Button type="button" variant="ghost" disabled={otpBusy} onClick={() => void sendEmailOtp()}>Resend code</Button>}
          {otpMessage && <p className={`mt-2 text-xs ${emailVerified ? "text-green-600" : "text-muted-foreground"}`}>{otpMessage}</p>}
        </div>

        {/* PHONE */}

        <Field
          data-invalid={!!(
            errors.phone ||
            errors.countryCode
          )}
        >
          <FieldLabel htmlFor="signup-phone">
            Phone Number
          </FieldLabel>

          <div className="flex gap-2">

            <Controller
              name="countryCode"
              control={
                form.control
              }
              render={({
                field,
              }) => (
                <Select
                  value={
                    field.value
                  }
                  onValueChange={
                    field.onChange
                  }
                >
                  <SelectTrigger
                    className="w-[92px] shrink-0"
                    aria-label="Country code"
                  >
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="+92">
                      PK +92
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />

            <Controller
              name="phone"
              control={
                form.control
              }
              render={({
                field,
                fieldState,
              }) => (
                <Input
                  {...field}
                  id="signup-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]*"
                  aria-invalid={
                    fieldState.invalid
                  }
                  placeholder="3XX XXXXXXX"
                  autoComplete="tel-national"
                  className="flex-1"
                  onChange={(
                    event
                  ) => {
                    const digits =
                      event
                        .target
                        .value
                        .replace(
                          /\D/g,
                          ""
                        )
                        .slice(
                          0,
                          10
                        )

                    field.onChange(
                      digits
                    )
                  }}
                />
              )}
            />
          </div>

          {(errors.phone ||
            errors.countryCode) && (
            <FieldError
              errors={[
                errors.phone,
                errors.countryCode,
              ].filter(
                Boolean
              )}
            />
          )}
        </Field>

        {/* PASSWORD */}

        <PasswordField
          control={
            form.control
          }
          name="password"
          placeholder="Create a password"
          autoComplete="new-password"
          footer={
            <PasswordChecklist
              password={
                password ?? ""
              }
            />
          }
        />

        {/* REFERRAL */}

        <Controller
          name="referralCode"
          control={
            form.control
          }
          render={({
            field,
            fieldState,
          }) => (
            <Field
              data-invalid={
                fieldState.invalid
              }
            >
              <FieldLabel htmlFor="signup-referralCode">
                Referral Code{" "}

                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>

              <Input
                {...field}
                id="signup-referralCode"
                aria-invalid={
                  fieldState.invalid
                }
                placeholder="Enter referral code"
                autoComplete="off"

                /*
                 * Referral codes are
                 * always stored uppercase.
                 */
                onChange={(
                  event
                ) => {
                  field.onChange(
                    event
                      .target
                      .value
                      .toUpperCase()
                      .replace(
                        /[^A-Z0-9]/g,
                        ""
                      )
                      .slice(
                        0,
                        8
                      )
                  )
                }}
              />

              {fieldState.invalid && (
                <FieldError
                  errors={[
                    fieldState.error,
                  ]}
                />
              )}
            </Field>
          )}
        />

        {errors.root && (
          <FieldError
            errors={[
              errors.root,
            ]}
          />
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={
            form.formState
              .isSubmitting
          }
        >
          {form.formState
            .isSubmitting && (
            <Loader2 className="animate-spin" />
          )}

          Create Account
        </Button>

      </FieldGroup>
    </form>
  )
}

export default SignupForm
