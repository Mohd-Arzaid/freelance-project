import express from "express";
import {
  adminLogin,
  logout,
  sendOtp,
  verifyOtp,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.route("/send-otp").post(sendOtp);
router.route("/verify-otp").post(verifyOtp);
router.route("/admin/login").post(adminLogin);
router.route("/logout").post(logout);

export default router;
