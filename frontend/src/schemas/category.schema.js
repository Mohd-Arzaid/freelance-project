import { z } from "zod";

const RESERVED_CATEGORY_SLUGS = new Set(["all", "admin"]);

const emptyToUndefined = (value) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

// Admin category form — matches backend create/update fields
export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required")
    .max(80, "Category name must be at most 80 characters"),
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
  image: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, "Image URL is too long").optional(),
  ),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0, "Sort order must be 0 or greater"),
});
