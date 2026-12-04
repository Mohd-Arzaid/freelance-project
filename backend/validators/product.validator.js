import { z } from "zod";

// emptyToUndefined -> empty string becomes undefined so optional fields can be skipped
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Slugs that must not clash with product routes
const RESERVED_PRODUCT_SLUGS = new Set(["all", "admin"]);

// coerceBoolean -> FormData sends "true"/"false" strings
const coerceBoolean = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}, z.boolean());

// coerceNonNegNumber -> FormData number strings → number ≥ 0
const coerceNonNegNumber = (message) =>
  z.preprocess((value) => {
    if (typeof value === "number") return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? value : parsed;
    }
    return value;
  }, z.number().min(0, message));

// coerceNonNegInt -> FormData number strings → integer ≥ 0
const coerceNonNegInt = (message) =>
  z.preprocess((value) => {
    if (typeof value === "number") return value;
    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);
      return Number.isNaN(parsed) ? value : parsed;
    }
    return value;
  }, z.number().int().min(0, message));

// cuttingOptions -> JSON string or array → trimmed non-empty strings
const coerceCuttingOptions = z.preprocess((value) => {
  if (value === undefined || value === null || value === "") return [];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : value;
    } catch {
      return value;
    }
  }
  return value;
}, z.array(z.string().trim()).transform((items) => items.filter(Boolean)));

// maxRetailPrice vs price -> if MRP is used it must be >= selling price
const refineMaxRetailPrice = (data, ctx) => {
  const { price, maxRetailPrice } = data;
  if (
    typeof price === "number" &&
    typeof maxRetailPrice === "number" &&
    maxRetailPrice > 0 &&
    maxRetailPrice < price
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["maxRetailPrice"],
      message: "Max retail price must be greater than or equal to selling price",
    });
  }
};

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid category id");

const productFields = {
  // name -> product title shown to customers
  name: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(120, "Product name must be at most 120 characters"),

  // slug -> URL name (e.g. chicken-biryani-cuts)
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

  // productCode -> optional admin code (e.g. CH-001)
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

  // category -> MongoDB Category id
  category: objectIdSchema,

  // description -> short product text
  description: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(1000, "Description is too long").optional(),
  ),

  // price -> selling price in INR
  price: coerceNonNegNumber("Price must be 0 or greater"),

  // maxRetailPrice -> crossed-out price on UI (0 = not used)
  maxRetailPrice: coerceNonNegNumber("Max retail price must be 0 or greater"),

  // netWeight -> pack weight number
  netWeight: coerceNonNegNumber("Net weight must be 0 or greater"),

  // unit -> g | kg | piece | pack
  unit: z.enum(["g", "kg", "piece", "pack"], {
    error: (issue) =>
      issue.input === undefined
        ? "Please select a unit (g, kg, piece, or pack)"
        : "Unit must be g, kg, piece, or pack",
  }),

  // stock -> packs left to sell
  stock: coerceNonNegInt("Stock must be 0 or greater"),

  // lowStockThreshold -> admin low-stock warning level
  lowStockThreshold: coerceNonNegInt("Low stock threshold must be 0 or greater"),

  // cuttingOptions -> cut choices for the customer
  cuttingOptions: coerceCuttingOptions,

  // isPrebook -> advance order flag
  isPrebook: coerceBoolean,

  // isActive -> show or hide in store
  isActive: coerceBoolean,

  // sortOrder -> list position (smaller = first)
  sortOrder: coerceNonNegInt("Sort order must be 0 or greater"),
};

// Image file is multipart (req.file) -> not validated here
export const createProductSchema = z
  .object({
    name: productFields.name,
    slug: productFields.slug,
    productCode: productFields.productCode,
    category: productFields.category,
    description: productFields.description,
    price: productFields.price,
    maxRetailPrice: productFields.maxRetailPrice.optional().default(0),
    netWeight: productFields.netWeight,
    unit: productFields.unit.optional().default("g"),
    stock: productFields.stock.optional().default(0),
    lowStockThreshold: productFields.lowStockThreshold.optional().default(5),
    cuttingOptions: productFields.cuttingOptions.optional().default([]),
    isPrebook: productFields.isPrebook.optional().default(false),
    isActive: productFields.isActive.optional().default(true),
    sortOrder: productFields.sortOrder.optional().default(0),
  })
  .superRefine(refineMaxRetailPrice);

// update -> all fields optional (image-only updates allowed in controller later)
export const updateProductSchema = z
  .object({
    name: productFields.name.optional(),
    slug: productFields.slug.optional(),
    productCode: productFields.productCode,
    category: productFields.category.optional(),
    description: z
      .string()
      .trim()
      .max(1000, "Description is too long")
      .optional(),
    price: productFields.price.optional(),
    maxRetailPrice: productFields.maxRetailPrice.optional(),
    netWeight: productFields.netWeight.optional(),
    unit: productFields.unit.optional(),
    stock: productFields.stock.optional(),
    lowStockThreshold: productFields.lowStockThreshold.optional(),
    cuttingOptions: productFields.cuttingOptions.optional(),
    isPrebook: productFields.isPrebook.optional(),
    isActive: productFields.isActive.optional(),
    sortOrder: productFields.sortOrder.optional(),
  })
  .superRefine(refineMaxRetailPrice);
