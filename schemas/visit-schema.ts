import * as z from "zod"

export const scheduleVisitSchema = z.object({
  date: z.string().min(1, "Please select a date"),
  time: z.string().min(1, "Please select a time"),
  comments: z.string().optional(),
})
