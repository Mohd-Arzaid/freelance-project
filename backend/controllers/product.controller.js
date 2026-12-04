import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";
import {
  createProductSchema,
  updateProductSchema,
} from "../validators/product.validator.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import destroyCloudinaryImage from "../utils/destroyCloudinaryImage.js";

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
// exceptId -> on update, ignore the product being edited so it does not match itself
// result -> found document = conflict (409), null = safe to create/update
const findDuplicateProduct = async ({ slug, productCode, exceptId = null }) => {
  const orConditions = [];

  if (slug !== undefined) orConditions.push({ slug });
  if (productCode) orConditions.push({ productCode });

  if (orConditions.length === 0) return null;

  const filter = { $or: orConditions };

  if (exceptId) {
    filter._id = { $ne: exceptId };
  }

  return Product.findOne(filter);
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

// updateProduct -> admin edits an existing product
// only changed fields are required; image can also be replaced or cleared on its own
export const updateProduct = async (req, res) => {
  try {
    // 1. productId from URL must be a valid Mongo ObjectId
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    // 2. validate body -> every field is optional on update
    // why -> admin may change price only, or just replace/clear the image
    const hasImageOp =
      Boolean(req.file) || req.body.clearImage === "true";

    const validationResult = updateProductSchema.safeParse(req.body);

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

    // empty request -> no fields and no image change, so nothing to update
    if (!hasFieldUpdate && !hasImageOp) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: ["At least one field is required to update the product"],
      });
    }

    // 3. find product by id -> 404 if it does not exist
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 4. category change -> confirm the new category id exists in DB
    if (data.category !== undefined) {
      const category = await Category.findById(data.category);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }
    }

    // 5. check slug and productCode are still unique after this update
    // skip this product's own id so it does not count as a duplicate of itself
    const nextSlug = data.slug !== undefined ? data.slug : product.slug;
    const nextProductCode =
      data.productCode !== undefined ? data.productCode : product.productCode;
    const slugChanged =
      data.slug !== undefined && data.slug !== product.slug;
    const productCodeChanged =
      data.productCode !== undefined &&
      data.productCode !== product.productCode;

    if (slugChanged || productCodeChanged) {
      const duplicate = await findDuplicateProduct({
        slug: slugChanged ? nextSlug : undefined,
        productCode: productCodeChanged ? nextProductCode : undefined,
        exceptId: productId,
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Product slug or product code is already in use",
        });
      }
    }

    // 6. copy each provided field onto the product (skip fields that were not sent)
    if (data.name !== undefined) product.name = data.name;
    if (data.slug !== undefined) product.slug = data.slug;
    if (data.productCode !== undefined) product.productCode = data.productCode;
    if (data.category !== undefined) product.category = data.category;
    if (data.description !== undefined) product.description = data.description;
    if (data.price !== undefined) product.price = data.price;
    if (data.maxRetailPrice !== undefined) {
      product.maxRetailPrice = data.maxRetailPrice;
    }
    if (data.netWeight !== undefined) product.netWeight = data.netWeight;
    if (data.unit !== undefined) product.unit = data.unit;
    if (data.stock !== undefined) product.stock = data.stock;
    if (data.lowStockThreshold !== undefined) {
      product.lowStockThreshold = data.lowStockThreshold;
    }
    if (data.cuttingOptions !== undefined) {
      product.cuttingOptions = data.cuttingOptions;
    }
    if (data.isPrebook !== undefined) product.isPrebook = data.isPrebook;
    if (data.isActive !== undefined) product.isActive = data.isActive;
    if (data.sortOrder !== undefined) product.sortOrder = data.sortOrder;

    // 7. image update -> new file replaces the URL, clearImage removes it, else keep as is
    // why -> old Cloudinary file should not stay orphaned after replace or clear
    const previousImageUrl = product.image;

    if (req.file) {
      try {
        product.image = await uploadToCloudinary(
          req.file,
          PRODUCT_IMAGE_FOLDER,
        );
      } catch (uploadError) {
        console.error("Product image upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload product image. Please try again.",
        });
      }

      if (previousImageUrl && previousImageUrl !== product.image) {
        await destroyCloudinaryImage(previousImageUrl);
      }
    } else if (req.body.clearImage === "true") {
      product.image = "";
      if (previousImageUrl) {
        await destroyCloudinaryImage(previousImageUrl);
      }
    }

    await product.save();

    // 8. return the updated product in API response format
    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: formatProductResponse(product),
    });
  } catch (error) {
    console.error("Update product error:", error);

    // Mongo error 11000 -> unique index failed (same slug or productCode already exists)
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

// Admin hides this product from customers by setting isActive to false.
// The product is not deleted from the database, so it can be shown again later.
export const deactivateProduct = async (req, res) => {
  try {
    // 1. Check that productId in the URL is a valid Mongo ObjectId
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }

    // 2. Find the product in the database. Stop with 404 if it does not exist.
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 3. Hide the product by setting isActive to false. Safe if it is already hidden.
    product.isActive = false;
    await product.save();

    // 4. Return the hidden product so the admin UI can refresh the row
    return res.status(200).json({
      success: true,
      message: "Product deactivated successfully",
      data: formatProductResponse(product),
    });
  } catch (error) {
    console.error("Deactivate product error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// escapeRegex -> user ke search text se special regex characters hataata / escape karta hai
// kyun -> warna user agar * ( ) . jaise characters likhe toh Mongo regex toot sakta hai ya galat match kare
// example -> search="chicken (boneless)" ko safe plain text bana deta hai
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Customer store list -> sirf active products (shop mein dikhne wale)
// Optional query params:
//   ?category= -> Mongo id ya slug (example: fresh-chicken)
//   ?search=   -> product name / slug ke andar text search (case-insensitive)
//   ?minPrice= / ?maxPrice= -> selling price range filter (INR)
//   ?cuttingOption= -> cuttingOptions array mein exact option (example: Curry Cut)
// Category na mile toh 404
export const getActiveProducts = async (req, res) => {
  try {
    // Base filter -> shop mein sirf active products dikhne chahiye
    const filter = { isActive: true };

    // 1. Optional ?category padho (string hone par trim, warna empty)
    let categoryQuery = "";

    if (typeof req.query.category === "string") {
      categoryQuery = req.query.category.trim();
    }

    // 2. Agar category di hai toh us category ko DB se find karo
    if (categoryQuery) {
      let category = null;

      // ObjectId valid hai toh id se dhundo, warna slug se dhundo
      const isMongoId = mongoose.Types.ObjectId.isValid(categoryQuery);

      if (isMongoId) {
        category = await Category.findById(categoryQuery);
      } else {
        // slug hamesha lowercase store hota hai
        category = await Category.findOne({
          slug: categoryQuery.toLowerCase(),
        });
      }

      // Category DB mein nahi mili
      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      // Ab sirf isi category ke products aayenge
      filter.category = category._id;
    }

    // 3. Optional ?search padho (string hone par trim)
    let searchQuery = "";

    if (typeof req.query.search === "string") {
      searchQuery = req.query.search.trim();
    }

    // 4. Agar search di hai toh name / slug pe regex filter banao
    if (searchQuery) {
      // pehle special characters escape karo taaki search plain text rahe
      const safeSearch = escapeRegex(searchQuery);

      // $or means in conditions mein se koi ek bhi match ho jaaye, toh document return
      // $regex: search text → name/slug ke andar keyword ko search karta hai, sirf exact match zaroori nahi
      // $options: "i" → uppercase aur lowercase ka difference ignore karta hai
      // for ex : search "chicken" ho toh "Chicken Biryani Cuts" aur slug "chicken-biryani-cuts" dono match ho sakte hain
      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { slug: { $regex: safeSearch, $options: "i" } },
      ];
    }

    // 5. Optional price range padho (?minPrice= / ?maxPrice=)
    // Number() string ko number banata hai; "abc" -> NaN
    // Sirf valid finite number aur >= 0 hone par hi filter lagate hain
    // galat / empty / negative value ignore (400 nahi)
    let minPrice = null;
    let maxPrice = null;

    if (typeof req.query.minPrice === "string" && req.query.minPrice.trim()) {
      const parsedMin = Number(req.query.minPrice.trim());

      // Number.isFinite -> NaN / Infinity reject
      if (Number.isFinite(parsedMin) && parsedMin >= 0) {
        minPrice = parsedMin;
      }
    }

    if (typeof req.query.maxPrice === "string" && req.query.maxPrice.trim()) {
      const parsedMax = Number(req.query.maxPrice.trim());

      if (Number.isFinite(parsedMax) && parsedMax >= 0) {
        maxPrice = parsedMax;
      }
    }

    // Dono diye hain aur min > max -> invalid range
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      return res.status(400).json({
        success: false,
        message: "minPrice cannot be greater than maxPrice",
      });
    }

    // Price filter object banao (sirf jo bounds valid hain)
    // $gte -> greater than or equal (price >= minPrice)
    // $lte -> less than or equal (price <= maxPrice)
    // for ex : ?minPrice=100&maxPrice=500 -> price 100 se 500 tak wale products
    if (minPrice !== null || maxPrice !== null) {
      filter.price = {};

      if (minPrice !== null) {
        filter.price.$gte = minPrice;
      }

      if (maxPrice !== null) {
        filter.price.$lte = maxPrice;
      }
    }

    // 6. Optional ?cuttingOption padho (string hone par trim)
    // Mongo array equality -> cuttingOptions mein yeh exact string ho toh match
    // for ex : ?cuttingOption=Curry%20Cut -> jinke cuttingOptions mein "Curry Cut" hai
    // empty / non-string ignore; case-sensitive exact match (seeded labels)
    if (
      typeof req.query.cuttingOption === "string" &&
      req.query.cuttingOption.trim()
    ) {
      filter.cuttingOptions = req.query.cuttingOption.trim();
    }

    // 7. Matching products lao, category name/slug attach karo, phir sort karo
    const products = await Product.find(filter)
      .populate("category", "name slug") // category id ki jagah name + slug bhejo
      .sort({
        sortOrder: 1, // pehle chhota sortOrder (list order)
        name: 1, // phir name A -> Z
      });

    // 8. Success response
    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      data: products.map(formatProductResponse),
    });
  } catch (error) {
    console.error("Get active products error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Customer product detail: fetch one product by its URL slug.
// Only active products are shown; deactivated ones return as not found.
export const getProductBySlug = async (req, res) => {
  try {
    // 1. Take the slug from the URL and reject empty values
    const { slug } = req.params;

    if (!slug?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Product slug is required",
      });
    }

    // 2. Find the active product with this slug and attach category name/slug
    const product = await Product.findOne({
      slug: slug.trim().toLowerCase(),
      isActive: true,
    }).populate("category", "name slug");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // 3. Return the product in the usual API response format
    return res.status(200).json({
      success: true,
      message: "Product fetched successfully",
      data: formatProductResponse(product),
    });
  } catch (error) {
    console.error("Get product by slug error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
