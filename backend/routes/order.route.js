import express from "express";
import { createOrder } from "../controllers/order.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Place order — login required (JWT cookie)
router.route("/").post(isAuthenticated, createOrder);

export default router;
