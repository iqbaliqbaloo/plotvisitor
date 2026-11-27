import * as z from "zod"

export const getInTouchSchema = z.object({
  name: z.string().optional(),
  phone: z.string().min(10, "Phone number is required"),
  email: z
    .string()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  message: z.string().optional(),
})
