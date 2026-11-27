import * as z from "zod"

const supportSubjectValues = [
  "general-inquiry",
  "account",
  "property-listing",
  "dealer",
  "visit-request",
  "subscription",
  "payment",
  "technical-issue",
  "other",
] as const

export const supportRequestSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .regex(
      /^03\d{9}$/,
      "Enter a valid 11-digit mobile number starting with 03"
    ),
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(50, "Name cannot exceed 50 characters")
    .regex(
      /^[\p{L}\s]+$/u,
      "Name can contain letters and spaces only"
    ),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .email("Please enter a valid email address"),
  subject: z.enum(supportSubjectValues, {
    message: "Please select a subject",
  }),
  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters")
    .max(1000, "Message cannot exceed 1000 characters"),
  requestType: z.enum(["complaint", "feedback"], {
    message: "Please select a request type",
  }),
})