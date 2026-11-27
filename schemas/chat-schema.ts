import * as z from "zod"

export const chatMessageSchema = z.object({
  message: z.string().min(1, "Type a message"),
})
