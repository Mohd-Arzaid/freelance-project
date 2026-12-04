import { z } from "zod";

// Empty string → undefined so optional fields can be omitted
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Static route segments that must not be used as category slugs
const RESERVED_CATEGORY_SLUGS = new Set(["all", "admin"]);

// FormData sends booleans/numbers as strings — coerce before Zod
const coerceBoolean = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}, z.boolean());

const coerceSortOrder = z.preprocess((value) => {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? value : parsed;
  }
  return value;
}, z.number().int().min(0, "Sort order must be 0 or greater"));

const categoryFields = {
  // Name shown in the customer store (e.g. Fresh Chicken)
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(80, "Category name must be at most 80 characters"),

  // URL-safe slug (e.g. fresh-chicken) — not reserved route names
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must be lowercase letters, numbers, and hyphens only",
    )
    .refine((value) => !RESERVED_CATEGORY_SLUGS.has(value), {
      message: "This slug is reserved",
    }),

  description: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, "Description is too long").optional(),
  ),

  isActive: coerceBoolean,

  sortOrder: coerceSortOrder,
};

// Image file is multipart (req.file) — not Zod body
export const createCategorySchema = z.object({
  name: categoryFields.name,
  slug: categoryFields.slug,
  description: categoryFields.description,
  isActive: categoryFields.isActive.optional().default(true),
  sortOrder: categoryFields.sortOrder.optional().default(0),
});

export const updateCategorySchema = z
  .object({
    name: categoryFields.name.optional(),
    slug: categoryFields.slug.optional(),
    description: z
      .string()
      .trim()
      .max(500, "Description is too long")
      .optional(),
    isActive: categoryFields.isActive.optional(),
    sortOrder: categoryFields.sortOrder.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required to update the category",
  });
