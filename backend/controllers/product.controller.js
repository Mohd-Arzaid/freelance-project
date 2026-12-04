import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import { createProductSchema } from "../validators/product.validator.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

const PRODUCT_IMAGE_FOLDER = "freelance-project/products";

// formatCategoryField -> populated category = { id, name, slug }, else keep ObjectId
const formatCategoryField = (category) => {
  if (category && typeof category === "object" && category._id) {
    return {
      id: category._id,
      name: category.name,
      slug: category.slug,
    };
  }

  return category;
};

// formatProductResponse -> return the product in a formatted response
const formatProductResponse = (product) => ({
  id: product._id,
  name: product.name,
  slug: product.slug,
  productCode: product.productCode ?? "",
  category: formatCategoryField(product.category),
  description: product.description,
  image: product.image,
  price: product.price,
  maxRetailPrice: product.maxRetailPrice,
  netWeight: product.netWeight,
  unit: product.unit,
  stock: product.stock,
  lowStockThreshold: product.lowStockThreshold,
  cuttingOptions: product.cuttingOptions,
  isPrebook: product.isPrebook,
  isActive: product.isActive,
  sortOrder: product.sortOrder,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
});

// findDuplicateProduct -> check if another product already uses this slug or productCode
// why -> URLs and admin codes must stay unique, two products cannot share them
// result -> found document = conflict (409), null = safe to create
const findDuplicateProduct = async ({ slug, productCode }) => {
  const orConditions = [];

  if (slug !== undefined) orConditions.push({ slug });
  if (productCode) orConditions.push({ productCode });

  if (orConditions.length === 0) return null;

  return Product.findOne({ $or: orConditions });
};

// Admin -> create a new product (optional image via multipart)
export const createProduct = async (req, res) => {
  try {
    // 1. validate the body
    const validationResult = createProductSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const data = validationResult.data;

    // 2. check if the category exists
    const category = await Category.findById(data.category);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // 3. check if the slug or productCode is already in use
    const duplicate = await findDuplicateProduct({
      slug: data.slug,
      productCode: data.productCode,
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Product slug or product code is already in use",
      });
    }

    // 4. optional image -> upload to Cloudinary (folder: freelance-project/products)
    let imageUrl = "";

    if (req.file) {
      try {
        imageUrl = await uploadToCloudinary(req.file, PRODUCT_IMAGE_FOLDER);
      } catch (uploadError) {
        console.error("Product image upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload product image. Please try again.",
        });
      }
    }

    // 5. create the product in the database
    const product = await Product.create({
      name: data.name,
      slug: data.slug,
      productCode: data.productCode,
      category: data.category,
      description: data.description ?? "",
      image: imageUrl,
      price: data.price,
      maxRetailPrice: data.maxRetailPrice,
      netWeight: data.netWeight,
      unit: data.unit,
      stock: data.stock,
      lowStockThreshold: data.lowStockThreshold,
      cuttingOptions: data.cuttingOptions,
      isPrebook: data.isPrebook,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    });

    // 6. return the new product
    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: formatProductResponse(product),
    });
  } catch (error) {
    console.error("Create product error:", error);

    // Mongo error 11000 -> unique index failed (same slug or productCode already exists)
    // why -> two creates can race past findDuplicateProduct, so catch it here and return 409
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product slug or product code is already in use",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// getAllProducts -> fetch all products for the admin panel table
// includes active (shown in store) and inactive (hidden, so admin can turn them on again)
export const getAllProducts = async (req, res) => {
  try {
    // 1. Load every product (active + inactive) and attach category name + slug
    const products = await Product.find()
      .populate("category", "name slug")
      .sort({
        sortOrder: 1,
        name: 1,
      });

    // 2. Return the list in API response format (id instead of _id, etc.)
    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: products.map(formatProductResponse),
    });
  } catch (error) {
    console.error("Get all products error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
