import { z } from "zod";

// Admin login form — email + password (matches backend adminLoginSchema)
export const adminLoginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
