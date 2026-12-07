import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from "../controllers/order.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

// List + place — login required
router.route("/").get(isAuthenticated, getMyOrders);
router.route("/").post(isAuthenticated, createOrder);

// Detail — login + ownership check inside controller
router.route("/:orderId").get(isAuthenticated, getOrderById);

export default router;
