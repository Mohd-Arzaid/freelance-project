import express from "express";
import { createProduct } from "../controllers/product.controller.js";
import { isAuthenticated, isAdmin } from "../middlewares/auth.middleware.js";
import { singleImageUpload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Admin only -> create a new product (optional image via multipart)
router
  .route("/")
  .post(isAuthenticated, isAdmin, singleImageUpload, createProduct);

export default router;
