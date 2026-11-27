import * as z from "zod"

// PROFILE_VALIDATION_START

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Full name must contain at least 3 characters.")
    .max(50, "Full name cannot contain more than 50 characters.")
    .regex(
      /^[\p{L}\s]+$/u,
      "Full name can only contain alphabets and spaces."
    )
    .refine(
      (value) => value.split(/\s+/).filter(Boolean).length >= 2,
      "Please enter your first and last name."
    ),

  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .max(254, "Email address is too long.")
    .email("Please enter a valid email address.")
    .refine(
      (value) => !/\s/.test(value),
      "Email address cannot contain spaces."
    ),

  phone: z
    .string()
    .min(1, "Phone number is required.")
    .regex(/^\d+$/, "Phone number can only contain numbers.")
    .length(11, "Phone number must contain exactly 11 digits.")
    .regex(
      /^03\d{9}$/,
      "Phone number must start with 03, for example 03123456789."
    ),

  cnic: z
    .string()
    .min(1, "CNIC is required.")
    .regex(
      /^\d{5}-\d{7}-\d$/,
      "CNIC must be in 12345-1234567-1 format."
    ),

  businessName: z
    .string()
    .trim()
    .min(2, "Real estate name must contain at least 2 characters.")
    .max(
      80,
      "Real estate name cannot contain more than 80 characters."
    )
    .regex(
      /^[\p{L}\p{N}\s&.,'()-]+$/u,
      "Real estate name contains unsupported characters."
    )
    .refine(
      (value) => /[\p{L}]/u.test(value),
      "Real estate name must contain at least one alphabet."
    ),
})

export type ProfileValues = z.infer<typeof profileSchema>

// PROFILE_VALIDATION_END