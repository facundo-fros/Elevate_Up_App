import * as z from "zod"

export const profileSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
