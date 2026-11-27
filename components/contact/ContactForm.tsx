"use client"

import { FormEvent, useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
} from "lucide-react"
import { motion } from "motion/react"

type Status =
  | "idle"
  | "loading"
  | "success"
  | "error"

const initialForm = {
  name: "",
  email: "",
  phone: "",
  inquiryType: "General Inquiry",
  subject: "",
  message: "",
}

const pakistanPhoneRegex =
  /^(?:03\d{9}|923\d{9}|\+923\d{9})$/

function sanitizePhoneInput(value: string) {
  let cleaned = value.replace(/[^\d+]/g, "")

  if (cleaned.startsWith("+")) {
    cleaned =
      "+" +
      cleaned
        .slice(1)
        .replace(/\+/g, "")
  } else {
    cleaned = cleaned.replace(/\+/g, "")
  }

  const maxLength = cleaned.startsWith("+")
    ? 13
    : cleaned.startsWith("92")
      ? 12
      : 11

  return cleaned.slice(0, maxLength)
}

function isValidPakistanPhone(value: string) {
  return pakistanPhoneRegex.test(
    value.trim()
  )
}

export default function ContactForm() {
  const [form, setForm] = useState(initialForm)

  const [status, setStatus] =
    useState<Status>("idle")

  const [feedback, setFeedback] =
    useState("")

  const [phoneError, setPhoneError] =
    useState("")

  const updateField = (
    field: keyof typeof initialForm,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    if (field === "phone") {
      setPhoneError("")
    }

    if (
      status === "success" ||
      status === "error"
    ) {
      setStatus("idle")
      setFeedback("")
    }
  }

  const validatePhone = () => {
    const phone = form.phone.trim()

    if (!phone) {
      setPhoneError(
        "Phone number is required."
      )

      return false
    }

    if (!isValidPakistanPhone(phone)) {
      setPhoneError(
        "Enter a valid Pakistani mobile number, e.g. 03001234567 or +923001234567."
      )

      return false
    }

    setPhoneError("")
    return true
  }

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    if (status === "loading") {
      return
    }

    if (!validatePhone()) {
      return
    }

    setStatus("loading")
    setFeedback("")

    try {
      const response = await fetch(
        "/api/contact",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            ...form,
            phone: form.phone.trim(),
          }),
        }
      )

      const rawText =
        await response.text()

      let result: {
        success?: boolean
        message?: string
      } = {}

      if (rawText) {
        try {
          result =
            JSON.parse(rawText)
        } catch {
          throw new Error(
            `Server returned an invalid response (${response.status}).`
          )
        }
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Unable to send message (${response.status}).`
        )
      }

      setStatus("success")

      setFeedback(
        result.message ||
          "Your message has been sent successfully."
      )

      setForm(initialForm)
      setPhoneError("")
    } catch (error) {
      console.error(
        "Contact form submit error:",
        error
      )

      setStatus("error")

      setFeedback(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      )
    }
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
      }}
      transition={{
        duration: 0.6,
      }}
      className="relative overflow-hidden rounded-[28px] border border-border bg-card p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08)] sm:p-8 lg:p-10"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative">
        <div className="mb-8">
          <span className="inline-flex rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-gold">
            Send us a message
          </span>

          <h2 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
            How can we help?
          </h2>

          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            Fill in the form and our team
            will get back to you as soon as
            possible.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-sm font-semibold text-foreground"
              >
                Full Name{" "}
                <span className="text-gold">
                  *
                </span>
              </label>

              <input
                id="name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={form.name}
                onChange={(event) =>
                  updateField(
                    "name",
                    event.target.value
                  )
                }
                placeholder="Your full name"
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/10"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-foreground"
              >
                Email Address{" "}
                <span className="text-gold">
                  *
                </span>
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(event) =>
                  updateField(
                    "email",
                    event.target.value
                  )
                }
                placeholder="you@example.com"
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/10"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label
                htmlFor="phone"
                className="text-sm font-semibold text-foreground"
              >
                Phone Number{" "}
                <span className="text-gold">
                  *
                </span>
              </label>

              <input
                id="phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                maxLength={13}
                value={form.phone}
                onChange={(event) => {
                  const sanitized =
                    sanitizePhoneInput(
                      event.target.value
                    )

                  updateField(
                    "phone",
                    sanitized
                  )
                }}
                onBlur={validatePhone}
                placeholder="03001234567"
                aria-invalid={
                  Boolean(phoneError)
                }
                aria-describedby={
                  phoneError
                    ? "phone-error"
                    : "phone-help"
                }
                className={`h-12 w-full rounded-xl border bg-background px-4 text-sm outline-none transition focus:ring-4 ${
                  phoneError
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
                    : "border-border focus:border-gold focus:ring-gold/10"
                }`}
              />

              {phoneError ? (
                <motion.p
                  id="phone-error"
                  initial={{
                    opacity: 0,
                    y: -3,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="flex items-start gap-1.5 text-xs leading-5 text-red-600"
                >
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />

                  {phoneError}
                </motion.p>
              ) : (
                <p
                  id="phone-help"
                  className="text-[11px] text-muted-foreground"
                >
                  Example: 03001234567 or
                  +923001234567
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="inquiryType"
                className="text-sm font-semibold text-foreground"
              >
                Inquiry Type{" "}
                <span className="text-gold">
                  *
                </span>
              </label>

              <select
                id="inquiryType"
                required
                value={form.inquiryType}
                onChange={(event) =>
                  updateField(
                    "inquiryType",
                    event.target.value
                  )
                }
                className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/10"
              >
                <option>
                  General Inquiry
                </option>

                <option>
                  Property Listing
                </option>

                <option>
                  Dealer Registration
                </option>

                <option>
                  Subscription Support
                </option>

                <option>
                  Technical Support
                </option>

                <option>
                  Complaint
                </option>

                <option>
                  Feedback
                </option>

                <option>
                  Partnership
                </option>

                <option>
                  Other
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="subject"
              className="text-sm font-semibold text-foreground"
            >
              Subject{" "}
              <span className="text-gold">
                *
              </span>
            </label>

            <input
              id="subject"
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={form.subject}
              onChange={(event) =>
                updateField(
                  "subject",
                  event.target.value
                )
              }
              placeholder="What is your inquiry about?"
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/10"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="message"
                className="text-sm font-semibold text-foreground"
              >
                Message{" "}
                <span className="text-gold">
                  *
                </span>
              </label>

              <span className="text-xs text-muted-foreground">
                {form.message.length}/5000
              </span>
            </div>

            <textarea
              id="message"
              required
              minLength={10}
              maxLength={5000}
              rows={6}
              value={form.message}
              onChange={(event) =>
                updateField(
                  "message",
                  event.target.value
                )
              }
              placeholder="Tell us how we can help you..."
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm leading-7 outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/10"
            />
          </div>

          {feedback && (
            <motion.div
              initial={{
                opacity: 0,
                y: -5,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                status === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                  : "border-red-500/30 bg-red-500/10 text-red-600"
              }`}
            >
              {status === "success" ? (
                <CheckCircle2 className="size-5 shrink-0" />
              ) : (
                <AlertCircle className="size-5 shrink-0" />
              )}

              <span>{feedback}</span>
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={status === "loading"}
            whileHover={
              status === "loading"
                ? undefined
                : {
                    y: -2,
                  }
            }
            whileTap={
              status === "loading"
                ? undefined
                : {
                    scale: 0.98,
                  }
            }
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold px-6 text-sm font-bold text-slate-950 shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Message

                <Send className="size-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  )
}