import { z } from "zod";

export const signupSchema = z.object({
  type: z.enum(["price_alert", "capacity_call"]),
  email: z.string().trim().email().max(254),
});

export type Signup = z.infer<typeof signupSchema>;
