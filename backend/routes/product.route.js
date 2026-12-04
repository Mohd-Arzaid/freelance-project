import express from "express";
import {
  createProduct,
  getAllProducts,
} from "../controllers/product.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";
import { singleImageUpload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Admin only -> create a new product (optional image via multipart)
router
  .route("/")
  .post(isAuthenticated, isAdmin, singleImageUpload, createProduct);

// Admin only -> fetch all products for the admin panel (active + inactive)
// keep /all above any future /:slug route so Express does not treat "all" as a slug
router.route("/all").get(isAuthenticated, isAdmin, getAllProducts);

export default router;
