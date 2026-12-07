import express from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderFulfillmentStatus,
} from "../controllers/order.controller.js";
import {
  isAuthenticated,
  isAdmin,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

// List + place — login required
router.route("/").get(isAuthenticated, getMyOrders);
router.route("/").post(isAuthenticated, createOrder);

// Admin — all orders (must be above /:orderId so "all" is not treated as id)
router.route("/all").get(isAuthenticated, isAdmin, getAllOrders);

// Admin — update tracker stage
router
  .route("/:orderId/fulfillment-status")
  .patch(isAuthenticated, isAdmin, updateOrderFulfillmentStatus);

// Detail — login + ownership check inside controller
router.route("/:orderId").get(isAuthenticated, getOrderById);

export default router;
