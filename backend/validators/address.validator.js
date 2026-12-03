import { z } from "zod";

// Empty string → undefined so optional fields can be omitted
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const addressFields = {
  // Fixed chips for multi-address UX (Home / Work / Other)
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
    z.string().trim().max(120, "Landmark is too long").optional()
  ),

  city: z.string().trim().min(1, "City is required"),

  state: z.string().trim().min(1, "State is required"),

  // India 6-digit pincode (first digit 1–9)
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit pincode"),

  country: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1, "Country is required").optional()
  ),

  isDefault: z.boolean(),
};

// Validates the request body for Create Address API
export const createAddressSchema = z.object({
  label: addressFields.label.default("Home"),
  fullName: addressFields.fullName,
  phoneNumber: addressFields.phoneNumber,
  street: addressFields.street,
  landmark: addressFields.landmark,
  city: addressFields.city,
  state: addressFields.state,
  pincode: addressFields.pincode,
  country: addressFields.country.default("India"),
  isDefault: addressFields.isDefault.optional().default(false),
});

// Validates the request body for Update Address API (partial — at least one field)
export const updateAddressSchema = z
  .object({
    label: addressFields.label.optional(),
    fullName: addressFields.fullName.optional(),
    phoneNumber: addressFields.phoneNumber.optional(),
    street: addressFields.street.optional(),
    // Keep "" so clients can clear landmark (emptyToUndefined would skip the update)
    landmark: z.string().trim().max(120, "Landmark is too long").optional(),
    city: addressFields.city.optional(),
    state: addressFields.state.optional(),
    pincode: addressFields.pincode.optional(),
    country: addressFields.country,
    isDefault: addressFields.isDefault.optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field is required to update the address",
    }
  );
