import { z } from "zod";

const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),

  email: z.preprocess(
    emptyToUndefined,
    z.email("Please enter a valid email address").optional(),
  ),

  phoneNumber: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number")
      .optional(),
  ),
});
