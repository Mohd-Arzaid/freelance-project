import mongoose from "mongoose";
import { Category } from "../models/category.model.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import destroyCloudinaryImage from "../utils/destroyCloudinaryImage.js";

const CATEGORY_IMAGE_FOLDER = "freelance-project/categories";

// Response clean bhejne ke liye helper.
// Mongo ka _id frontend ko id naam se milta hai — baaki fields same.
const formatCategoryResponse = (category) => ({
  id: category._id,
  name: category.name,
  slug: category.slug,
  description: category.description,
  image: category.image,
  isActive: category.isActive,
  sortOrder: category.sortOrder,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

// Same name ya same slug dobara na aaye — check karne wala helper.
// Update pe exceptId dena: khud wali category ko duplicate mat gino.
const findDuplicateCategory = async ({ name, slug, exceptId = null }) => {
  const orConditions = [];

  if (name !== undefined) orConditions.push({ name });
  if (slug !== undefined) orConditions.push({ slug });

  if (orConditions.length === 0) return null;

  const filter = { $or: orConditions };

  if (exceptId) {
    filter._id = { $ne: exceptId };
  }

  return Category.findOne(filter);
};

// Store for customers — sirf active categories will show.
// Isse customer browse page pe category list aati hai.
export const getActiveCategories = async (req, res) => {
  try {
    // 1. Sirf active categories lao — customer store pe yahi dikhni chahiye
    // sortOrder se order control hota hai (chhota number pehle)
    const categories = await Category.find({ isActive: true }).sort({
      sortOrder: 1,
      name: 1,
    });

    // 2. Clean format mein list return karo
    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories.map(formatCategoryResponse),
    });
  } catch (error) {
    console.error("Get active categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Customer — ek category uske slug se lao (URL friendly name).
// Example: /categories/fresh-chicken
export const getCategoryBySlug = async (req, res) => {
  try {
    // 1. URL se slug nikalo
    const { slug } = req.params;

    if (!slug?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category slug is required",
      });
    }

    // 2. Is slug wali active category dhundo
    // Inactive ho to customer ko 404 — hide treat karo
    const category = await Category.findOne({
      slug: slug.trim().toLowerCase(),
      isActive: true,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // 3. Category mil gayi — response bhejo
    return res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: formatCategoryResponse(category),
    });
  } catch (error) {
    console.error("Get category by slug error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Admin panel ke liye — saari categories (active + inactive).
// Inactive isliye chahiye taaki admin wapas on kar sake.
// Route pe isAuthenticated + isAdmin already laga hota hai.
export const getAllCategories = async (req, res) => {
  try {
    // 1. Saari categories lao — filter isActive ka nahi
    const categories = await Category.find().sort({
      sortOrder: 1,
      name: 1,
    });

    // 2. Clean format mein list return karo
    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories.map(formatCategoryResponse),
    });
  } catch (error) {
    console.error("Get all categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Admin — nayi category create.
// Route pe admin check ho chuka hota hai; yahan validation + DB save.
export const createCategory = async (req, res) => {
  try {
    // 1. Body validate karo (name, slug, etc.)
    const validationResult = createCategorySchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const data = validationResult.data;

    // 2. Duplicate name ya slug? Hai to 409 — do categories same slug nahi le sakti
    const duplicate = await findDuplicateCategory({
      name: data.name,
      slug: data.slug,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug is already in use",
      });
    }

    // 3. Optional image → Cloudinary (folder: freelance-project/categories)
    let imageUrl = "";

    if (req.file) {
      try {
        imageUrl = await uploadToCloudinary(req.file, CATEGORY_IMAGE_FOLDER);
      } catch (uploadError) {
        console.error("Category image upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload category image. Please try again.",
        });
      }
    }

    // 4. DB mein category banao
    const category = await Category.create({
      name: data.name,
      slug: data.slug,
      description: data.description ?? "",
      image: imageUrl,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    });

    // 5. Nayi category return karo
    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: formatCategoryResponse(category),
    });
  } catch (error) {
    console.error("Create category error:", error);

    // Race condition: do requests same time — Mongo unique index tod de to 409
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Admin — existing category update.
// Poori body zaroori nahi — jo field aayi wahi change hoti hai.
export const updateCategory = async (req, res) => {
  try {
    // 1. URL wala categoryId valid ObjectId hai ya nahi
    const { categoryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category id",
      });
    }

    // 2. Body validate (fields optional). Image-only ops allowed via file / clearImage.
    const hasImageOp =
      Boolean(req.file) || req.body.clearImage === "true";

    const validationResult = updateCategorySchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const data = validationResult.data;
    const hasFieldUpdate = Object.values(data).some(
      (value) => value !== undefined,
    );

    if (!hasFieldUpdate && !hasImageOp) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: ["At least one field is required to update the category"],
      });
    }

    // 3. Category DB mein hai ya nahi
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // 4. Agar name ya slug change ho raha hai — dusri category se clash to nahi
    // exceptId = khud ko duplicate mat gino
    const nextName = data.name !== undefined ? data.name : category.name;
    const nextSlug = data.slug !== undefined ? data.slug : category.slug;
    const nameChanged = data.name !== undefined && data.name !== category.name;
    const slugChanged = data.slug !== undefined && data.slug !== category.slug;

    if (nameChanged || slugChanged) {
      const duplicate = await findDuplicateCategory({
        name: nameChanged ? nextName : undefined,
        slug: slugChanged ? nextSlug : undefined,
        exceptId: categoryId,
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Category name or slug is already in use",
        });
      }
    }

    // 5. Sirf wahi fields update karo jo request mein aayi hain
    if (data.name !== undefined) category.name = data.name;
    if (data.slug !== undefined) category.slug = data.slug;
    if (data.description !== undefined) category.description = data.description;
    if (data.isActive !== undefined) category.isActive = data.isActive;
    if (data.sortOrder !== undefined) category.sortOrder = data.sortOrder;

    // 6. Image: naya file → replace; clearImage → ""; warna pehle wali URL
    // Old Cloudinary asset best-effort destroy (fail request nahi karega)
    const previousImageUrl = category.image;

    if (req.file) {
      try {
        category.image = await uploadToCloudinary(
          req.file,
          CATEGORY_IMAGE_FOLDER,
        );
      } catch (uploadError) {
        console.error("Category image upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload category image. Please try again.",
        });
      }

      if (previousImageUrl && previousImageUrl !== category.image) {
        await destroyCloudinaryImage(previousImageUrl);
      }
    } else if (req.body.clearImage === "true") {
      category.image = "";
      if (previousImageUrl) {
        await destroyCloudinaryImage(previousImageUrl);
      }
    }

    await category.save();

    // 7. Updated category return karo
    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: formatCategoryResponse(category),
    });
  } catch (error) {
    console.error("Update category error:", error);

    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Category name or slug is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Admin — category hard delete nahi.
// isActive false = customer store se hide.
// Baad mein products is category se link ho sakte hain, isliye soft hide.
export const deactivateCategory = async (req, res) => {
  try {
    // 1. categoryId valid hai ya nahi
    const { categoryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category id",
      });
    }

    // 2. Category dhundo
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // 3. Soft hide — pehle se inactive ho to bhi theek (dobara false)
    category.isActive = false;
    await category.save();

    // 4. Updated category return karo
    return res.status(200).json({
      success: true,
      message: "Category deactivated successfully",
      data: formatCategoryResponse(category),
    });
  } catch (error) {
    console.error("Deactivate category error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
