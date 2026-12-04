import express from "express";
import {
  getActiveProducts,
  getProductBySlug,
  createProduct,
  getAllProducts,
  updateProduct,
  deactivateProduct,
} from "../controllers/product.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";
import { singleImageUpload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Customer store — active products only, no login required
router.route("/").get(getActiveProducts);

// Admin only -> create a new product (optional image via multipart)
router
  .route("/")
  .post(isAuthenticated, isAdmin, singleImageUpload, createProduct);

// Admin only -> fetch all products for the admin panel (active + inactive)
// keep /all above /:slug so Express does not treat "all" as a slug
router.route("/all").get(isAuthenticated, isAdmin, getAllProducts);

// Customer — one active product by slug (example: /chicken-biryani-cuts)
router.route("/:slug").get(getProductBySlug);

// Admin only -> update an existing product (optional new image / clearImage)
router
  .route("/:productId")
  .patch(isAuthenticated, isAdmin, singleImageUpload, updateProduct);

// Admin only -> soft-hide a product (isActive = false), no hard delete
router
  .route("/:productId/deactivate")
  .patch(isAuthenticated, isAdmin, deactivateProduct);

export default router;
