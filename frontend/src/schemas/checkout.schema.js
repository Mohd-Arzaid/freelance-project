import { z } from "zod";

import { CHECKOUT_LOCALITIES } from "@/components/checkout/checkout-constants";

const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const localityEnum = z.enum(
  /** @type {[string, ...string[]]} */ (CHECKOUT_LOCALITIES),
  {
    error: () => "Please select a locality",
  },
);

export const checkoutAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),

  phoneNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),

  street: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters"),

  locality: localityEnum,

  pincode: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit pincode")
      .optional(),
  ),
});

export const checkoutSlotSchema = z.object({
  slot: z.enum(["morning", "express", "evening"], {
    error: () => "Please select a delivery slot",
  }),
});

export const checkoutPaymentSchema = z.object({
  payment: z.enum(["upi", "cod", "card"], {
    error: () => "Please select a payment method",
  }),
});
