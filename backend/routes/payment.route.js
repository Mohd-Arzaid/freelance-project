import express from "express";
import { createRazorpayOrder } from "../controllers/payment.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Online pay se pehle Razorpay Order — login required
router.route("/razorpay/order").post(isAuthenticated, createRazorpayOrder);

export default router;
