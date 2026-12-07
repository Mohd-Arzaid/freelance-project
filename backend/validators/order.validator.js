import { z } from "zod";

// CREATE ORDER VALIDATOR
// Purpose -> Place Order API ke request body ko validate karna
// pehle DB mein save hone se
//
// Body mein Nahi aayega (controller set karega):
// - orderNumber → server generate karega (ELT-12345)
// - customer → JWT se req.user.userId
// - paymentStatus / fulfillmentStatus → defaults pending / placed
//
// Example body shape:
// {
//   items: [{ product, productNameAtOrderTime, ... }],
//   deliveryAddressSnapshot: { fullName, phoneNumber, street, deliveryLocality, pincode },
//   selectedDeliverySlot: "morning",
//   selectedPaymentMethod: "upi",
//   billBreakdown: { itemsSubtotal, discount, deliveryFee, hygienePackagingFee, amountPayable },
//   appliedCouponCode: "ELITE20"
// }

// emptyToUndefined -> empty string ko undefined banaata hai
// taaki optional fields skip ho sakein
// Example: pincode: "" → undefined → optional pass
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// mongoObjectIdSchema -> 24-char hex MongoDB ObjectId
// Example: "65f1a2b3c4d5e6f7a8b9c0d1"
const mongoObjectIdSchema = (invalidMessage) =>
  z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, invalidMessage);

// 1. ORDER LINE ITEM
// Cart ki ek line — product ref + order-time snapshot fields
// Example: Chicken Biryani Cuts, Biryani Cut, ₹299 × 2 packs
const orderLineItemSchema = z.object({
  // Catalog Product id — admin/history ke liye
  product: mongoObjectIdSchema("Invalid product id"),

  // Order place karte waqt product ka title
  productNameAtOrderTime: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(120, "Product name must be at most 120 characters"),

  // Order-time image URL — empty allowed (UI placeholder)
  productImageAtOrderTime: z.preprocess(
    emptyToUndefined,
    z.string().trim().optional().default(""),
  ),

  // Cutting style — empty aaye toh Standard
  // Example: "Curry Cut" | "Biryani Cut" | "Standard"
  selectedCuttingStyle: z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return trimmed === "" ? "Standard" : trimmed;
    },
    z
      .string()
      .min(1, "Cutting style is required")
      .max(80, "Cutting style must be at most 80 characters")
      .default("Standard"),
  ),

  // Selling price per pack at order time (INR)
  pricePerPackAtOrderTime: z
    .number({ error: () => "Price per pack must be a number" })
    .min(0, "Price per pack cannot be negative"),

  // Kitne packs — kam se kam 1
  packQuantity: z
    .number({ error: () => "Pack quantity must be a number" })
    .int("Pack quantity must be a whole number")
    .min(1, "Pack quantity must be at least 1"),
});

// 2. DELIVERY ADDRESS SNAPSHOT
// Address collection se ALAG copy validate karte hain
// kyunki yeh order history ke liye freeze hogi
const deliveryAddressSnapshotSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(80, "Full name must be at most 80 characters"),

  // Checkout parity — exact 10-digit Indian mobile
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),

  street: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters")
    .max(200, "Street address must be at most 200 characters"),

  // Area / colony — Example: "Banjara Hills"
  deliveryLocality: z
    .string()
    .trim()
    .min(2, "Locality is required")
    .max(80, "Locality must be at most 80 characters"),

  // Optional PIN — empty OK; warna valid 6-digit India pincode
  pincode: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .trim()
      .regex(/^[1-9][0-9]{5}$/, "Please enter a valid 6-digit pincode")
      .optional()
      .default(""),
  ),
});

// 3. BILL BREAKDOWN
// Cart bill snapshot — soft math check se client spoof pakadte hain
// Example: itemsSubtotal 600 - discount 120 + deliveryFee 0 + hygiene 0 = amountPayable 480
const billBreakdownSchema = z
  .object({
    itemsSubtotal: z
      .number({ error: () => "Items subtotal must be a number" })
      .min(0, "Items subtotal cannot be negative"),

    discount: z
      .number({ error: () => "Discount must be a number" })
      .min(0, "Discount cannot be negative")
      .default(0),

    deliveryFee: z
      .number({ error: () => "Delivery fee must be a number" })
      .min(0, "Delivery fee cannot be negative")
      .default(0),

    hygienePackagingFee: z
      .number({ error: () => "Hygiene packaging fee must be a number" })
      .min(0, "Hygiene packaging fee cannot be negative")
      .default(0),

    amountPayable: z
      .number({ error: () => "Amount payable must be a number" })
      .min(0, "Amount payable cannot be negative"),
  })
  .superRefine((bill, validationContext) => {
    // Expected = subtotal - discount + delivery + packaging
    // Math.round isliye — floating paisa edge cases avoid
    const expectedAmountPayable = Math.round(
      bill.itemsSubtotal -
        bill.discount +
        bill.deliveryFee +
        bill.hygienePackagingFee,
    );

    if (Math.round(bill.amountPayable) !== expectedAmountPayable) {
      validationContext.addIssue({
        code: "custom",
        path: ["amountPayable"],
        message: `Amount payable must equal items subtotal minus discount plus fees (expected ${expectedAmountPayable})`,
      });
    }
  });

// 4. CREATE ORDER SCHEMA (exported)
// Place Order API ka poora body
export const createOrderSchema = z.object({
  // Kam se kam 1 line item
  items: z
    .array(orderLineItemSchema)
    .min(1, "Order must have at least one item"),

  deliveryAddressSnapshot: deliveryAddressSnapshotSchema,

  // Optional — saved Address se aaya ho toh ObjectId; warna omit / null / ""
  // Example: linkedSavedAddress = "65f1a2..." ya undefined
  linkedSavedAddress: z.preprocess(
    (value) => {
      if (value === null || value === undefined) return undefined;
      if (typeof value === "string" && value.trim() === "") return undefined;
      return value;
    },
    mongoObjectIdSchema("Invalid saved address id").optional(),
  ),

  // Elite slot radios
  selectedDeliverySlot: z.enum(["morning", "express", "evening"], {
    error: () => "Please select a valid delivery slot",
  }),

  // Elite payment radios
  selectedPaymentMethod: z.enum(["upi", "cod", "card"], {
    error: () => "Please select a valid payment method",
  }),

  billBreakdown: billBreakdownSchema,

  // Coupon optional — empty → ""; uppercase for ELITE20 / FREEDEL
  appliedCouponCode: z.preprocess(
    (value) => {
      if (value === null || value === undefined) return "";
      if (typeof value !== "string") return value;
      return value.trim().toUpperCase();
    },
    z
      .string()
      .max(32, "Coupon code must be at most 32 characters")
      .default(""),
  ),
});

// UPDATE FULFILLMENT STATUS (admin)
// Purpose -> Order tracker stage badalna (placed → cut → packed → …)
// Example: fulfillmentStatus = "cut" → UI pe "Sanitized Cut" active
export const updateOrderFulfillmentStatusSchema = z.object({
  fulfillmentStatus: z.enum(
    ["placed", "cut", "packed", "out_for_delivery", "delivered", "cancelled"],
    {
      error: () => "Invalid fulfillment status",
    },
  ),
});
