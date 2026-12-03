import { z } from "zod";

// Empty string → undefined so optional fields can be omitted
const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Static route segments that must not be used as category slugs
const RESERVED_CATEGORY_SLUGS = new Set(["all", "admin"]);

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
      "Slug must be lowercase letters, numbers, and hyphens only"
    )
    .refine((value) => !RESERVED_CATEGORY_SLUGS.has(value), {
      message: "This slug is reserved",
    }),

  description: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, "Description is too long").optional()
  ),

  // Cloudinary URL later — keep as plain string for now
  image: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, "Image URL is too long").optional()
  ),

  isActive: z.boolean(),

  sortOrder: z.number().int().min(0, "Sort order must be 0 or greater"),
};

// Validates the request body for Create Category API
export const createCategorySchema = z.object({
  name: categoryFields.name,
  slug: categoryFields.slug,
  description: categoryFields.description,
  image: categoryFields.image,
  isActive: categoryFields.isActive.optional().default(true),
  sortOrder: categoryFields.sortOrder.optional().default(0),
});

// Validates the request body for Update Category API (partial — at least one field)
export const updateCategorySchema = z
  .object({
    name: categoryFields.name.optional(),
    slug: categoryFields.slug.optional(),
    // Keep "" so clients can clear description / image
    description: z
      .string()
      .trim()
      .max(500, "Description is too long")
      .optional(),
    image: z.string().trim().max(500, "Image URL is too long").optional(),
    isActive: categoryFields.isActive.optional(),
    sortOrder: categoryFields.sortOrder.optional(),
  })
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "At least one field is required to update the category",
    }
  );
