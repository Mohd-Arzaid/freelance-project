import { z } from "zod";

// Empty string → undefined so optional email/phone can be omitted
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Validates the request body for Update Profile API
export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),

  // Optional — phone-OTP users can add email later (StudyNotion-style profile edit)
  email: z.preprocess(
    emptyToUndefined,
    z.email("Please enter a valid email address").optional()
  ),

  // Optional — email-OTP users can add phone later
  phoneNumber: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number")
      .optional()
  ),
});
