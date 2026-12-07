import express from "express";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../controllers/payment.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Online pay se pehle Razorpay Order — login required
router.route("/razorpay/order").post(isAuthenticated, createRazorpayOrder);

// Checkout success → HMAC verify + paid Elite order
router.route("/razorpay/verify").post(isAuthenticated, verifyRazorpayPayment);

export default router;
