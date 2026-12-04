import express from "express";
import {
  getActiveCategories,
  getCategoryBySlug,
  getAllCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
} from "../controllers/category.controller.js";
import {
  isAuthenticated,
  isAdmin,
} from "../middlewares/auth.middleware.js";
import { singleImageUpload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Store for customers — sirf active categories dikhengi.
// Login ki zaroorat nahi. Inactive categories yahan nahi aati.
router.route("/").get(getActiveCategories);

// Admin only — nayi category create (optional image via multipart).
// Pehle auth, phir admin, phir multer image field.
router
  .route("/")
  .post(isAuthenticated, isAdmin, singleImageUpload, createCategory);

// Route order matters in Express.
// Example: GET /all = admin ke liye saari categories (active + inactive)
// GET /:slug = customer ke liye ek category uske slug se
// /all ko /:slug se PEHLE register karna hai.
router.route("/all").get(isAuthenticated, isAdmin, getAllCategories);

// Customer — ek category uske slug se lao (jaise /fresh-chicken).
router.route("/:slug").get(getCategoryBySlug);

// Admin only — existing category update (optional new image / clearImage).
router
  .route("/:categoryId")
  .patch(isAuthenticated, isAdmin, singleImageUpload, updateCategory);

// Admin only — category delete nahi, hide karo (isActive = false).
router
  .route("/:categoryId/deactivate")
  .patch(isAuthenticated, isAdmin, deactivateCategory);

export default router;
