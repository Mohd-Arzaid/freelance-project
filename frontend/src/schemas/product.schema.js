import { z } from "zod";

const RESERVED_PRODUCT_SLUGS = new Set(["all", "admin"]);

const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Admin product form — image is File state (not URL string)
export const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Product name is required")
      .max(120, "Product name must be at most 120 characters"),

    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase letters, numbers, and hyphens only",
      )
      .refine((value) => !RESERVED_PRODUCT_SLUGS.has(value), {
        message: "This slug is reserved",
      }),

    productCode: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .trim()
        .toUpperCase()
        .max(40, "Product code must be at most 40 characters")
        .regex(
          /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/,
          "Product code must be letters, numbers, and hyphens only",
        )
        .optional(),
    ),

    category: z
      .string()
      .trim()
      .min(1, "Please select a category")
      .regex(/^[a-fA-F0-9]{24}$/, "Invalid category id"),

    description: z.preprocess(
      emptyToUndefined,
      z.string().trim().max(1000, "Description is too long").optional(),
    ),

    price: z.coerce.number().min(0, "Price must be 0 or greater"),

    maxRetailPrice: z.coerce
      .number()
      .min(0, "Max retail price must be 0 or greater")
      .default(0),

    netWeight: z.coerce.number().min(0, "Net weight must be 0 or greater"),

    unit: z.enum(["g", "kg", "piece", "pack"], {
      error: () => "Unit must be g, kg, piece, or pack",
    }),

    stock: z.coerce.number().int().min(0, "Stock must be 0 or greater"),

    lowStockThreshold: z.coerce
      .number()
      .int()
      .min(0, "Low stock threshold must be 0 or greater"),

    sortOrder: z.coerce
      .number()
      .int()
      .min(0, "Sort order must be 0 or greater"),

    // Form field is comma-separated text → array of trimmed strings
    cuttingOptions: z.preprocess((value) => {
      if (Array.isArray(value)) return value;
      if (typeof value !== "string" || value.trim() === "") return [];
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }, z.array(z.string())),

    isPrebook: z.boolean(),
    isActive: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (
      typeof data.price === "number" &&
      typeof data.maxRetailPrice === "number" &&
      data.maxRetailPrice > 0 &&
      data.maxRetailPrice < data.price
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxRetailPrice"],
        message:
          "Max retail price must be greater than or equal to selling price",
      });
    }
  });
