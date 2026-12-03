import express from "express";
import {
  getMyProfile,
  updateProfile,
} from "../controllers/profile.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.route("/my-profile").get(isAuthenticated, getMyProfile);
router.route("/").patch(isAuthenticated, updateProfile);

export default router;
