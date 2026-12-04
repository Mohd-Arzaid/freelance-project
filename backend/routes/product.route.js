import express from "express";
import {
  createProduct,
  getAllProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";
import { singleImageUpload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Admin only -> create a new product (optional image via multipart)
router
  .route("/")
  .post(isAuthenticated, isAdmin, singleImageUpload, createProduct);

// Admin only -> fetch all products for the admin panel (active + inactive)
// keep /all above /:productId so Express does not treat "all" as an id
router.route("/all").get(isAuthenticated, isAdmin, getAllProducts);

// Admin only -> update an existing product (optional new image / clearImage)
router
  .route("/:productId")
  .patch(isAuthenticated, isAdmin, singleImageUpload, updateProduct);

export default router;
