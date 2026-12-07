import { z } from "zod";
import { createOrderSchema } from "./order.validator.js";

// CREATE RAZORPAY ORDER VALIDATOR
// Purpose -> Checkout se pehle Razorpay Order create API ka body check karna
// Amount client se trust nahi — sirf cart lines + optional coupon
//
// Example body:
// {
//   items: [{ product: "65f1...", packQuantity: 2 }],
//   appliedCouponCode: "ELITE20"
// }

// mongoObjectIdSchema -> 24-char hex MongoDB ObjectId
// Example: "65f1a2b3c4d5e6f7a8b9c0d1"
const mongoObjectIdSchema = (invalidMessage) =>
  z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, invalidMessage);

// 1. CART LINE (pricing only)
// product id + kitne packs — price DB se aayega
// Example: product Chicken Breast, packQuantity 2
const razorpayOrderLineItemSchema = z.object({
  product: mongoObjectIdSchema("Invalid product id"),

  packQuantity: z
    .number({ error: () => "Pack quantity must be a number" })
    .int("Pack quantity must be a whole number")
    .min(1, "Pack quantity must be at least 1"),
});

// 2. CREATE RAZORPAY ORDER BODY
export const createRazorpayOrderSchema = z.object({
  items: z
    .array(razorpayOrderLineItemSchema)
    .min(1, "At least one item is required"),

  // Empty / missing → no coupon; trim + uppercase for ORDER_COUPONS lookup
  // Example: "elite20" → "ELITE20"
  appliedCouponCode: z.preprocess(
    (value) => {
      if (value === null || value === undefined) return "";
      if (typeof value !== "string") return value;
      return value.trim().toUpperCase();
    },
    z.string().max(40, "Coupon code must be at most 40 characters").default(""),
  ),
});

// VERIFY RAZORPAY PAYMENT + PLACE ELITE ORDER
// Purpose -> Checkout handler ke baad HMAC verify + paid Mongo order
// billBreakdown client se nahi — server dubara compute karega
// Example: razorpay_order_id "order_xxx" + upi cart payload
export const verifyRazorpayPaymentSchema = createOrderSchema
  .omit({ billBreakdown: true })
  .extend({
    razorpay_order_id: z
      .string()
      .trim()
      .min(1, "Razorpay order id is required"),

    razorpay_payment_id: z
      .string()
      .trim()
      .min(1, "Razorpay payment id is required"),

    razorpay_signature: z
      .string()
      .trim()
      .min(1, "Razorpay signature is required"),

    // Online only — COD is POST /orders
    selectedPaymentMethod: z.enum(["upi", "card"], {
      error: () => "Online payment method must be upi or card",
    }),
  });
