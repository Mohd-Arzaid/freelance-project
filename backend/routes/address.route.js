import express from "express";
import {
  getMyAddresses,
  createAddress,
  getAddressById,
  updateAddress,
  deleteAddress,
} from "../controllers/address.controller.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.route("/").get(isAuthenticated, getMyAddresses);
router.route("/").post(isAuthenticated, createAddress);
router.route("/:addressId").get(isAuthenticated, getAddressById);
router.route("/:addressId").patch(isAuthenticated, updateAddress);
router.route("/:addressId").delete(isAuthenticated, deleteAddress);

export default router;
