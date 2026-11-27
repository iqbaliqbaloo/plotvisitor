import * as z from "zod"

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .regex(
    /[0-9]/,
    "Password must contain at least one number."
  )
  .regex(
    /[A-Z]/,
    "Password must contain at least one uppercase letter."
  )
  .regex(
    /[^a-zA-Z0-9]/,
    "Password must contain at least one special character."
  )

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Full name is required"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address."),

  countryCode: z
    .string()
    .min(2, "Country code is required"),

  phone: z
    .string()
    .regex(
      /^3\d{9}$/,
      "Enter a valid Pakistani mobile number, e.g. 3XXXXXXXXX."
    ),

  password: passwordSchema,

  referralCode: z
    .string()
    .optional(),
})

export const signInSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address."),

  password: z
    .string()
    .min(1, "Password is required"),
})

export const forgotSchema = z.object({
  email: z
    .string()
    .email("Please enter a valid email address."),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required."),

    newPassword: passwordSchema,

    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password."),
  })
  .refine(
    (values) =>
      values.newPassword ===
      values.confirmPassword,
    {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (values) =>
      values.currentPassword !==
      values.newPassword,
    {
      message:
        "New password must be different from current password.",
      path: ["newPassword"],
    }
  )