import { z } from "zod";

const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const addressFormSchema = z.object({
  label: z.enum(["Home", "Work", "Other"], {
    error: () => "Label must be Home, Work, or Other",
  }),

  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),

  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number"),

  street: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters"),

  landmark: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(120, "Landmark is too long").optional(),
  ),

  city: z.string().trim().min(1, "City is required"),

  state: z.string().trim().min(1, "State is required"),

  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit pincode"),

  country: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1, "Country is required").optional(),
  ),

  isDefault: z.boolean(),
});
