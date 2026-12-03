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

const router = express.Router();

// Store for customers — sirf active categories dikhengi.
// Login ki zaroorat nahi. Inactive categories yahan nahi aati.
router.route("/").get(getActiveCategories);

// Admin only — nayi category create karne ke liye.
// Pehle isAuthenticated (login check), phir isAdmin (role check).
router.route("/").post(isAuthenticated, isAdmin, createCategory);

// Route order matters in Express.
// Example: GET /all = admin ke liye saari categories (active + inactive)
// GET /:slug = customer ke liye ek category uske slug se
// /all ko /:slug se PEHLE register karna hai.
// Agar /:slug pehle hoga, to /all ko Express "all" naam ka slug samajh lega
// aur galat handler chalega.
router.route("/all").get(isAuthenticated, isAdmin, getAllCategories);

// Customer — ek category uske slug se lao (jaise /fresh-chicken).
// Sirf active category milegi.
router.route("/:slug").get(getCategoryBySlug);

// Admin only — existing category update (name, slug, isActive, etc.).
router.route("/:categoryId").patch(isAuthenticated, isAdmin, updateCategory);

// Admin only — category delete nahi, hide karo (isActive = false).
// Alag path isliye taaki normal update se confuse na ho.
router
  .route("/:categoryId/deactivate")
  .patch(isAuthenticated, isAdmin, deactivateCategory);

export default router;
