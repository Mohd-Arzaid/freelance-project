import mongoose from "mongoose";
import { Address } from "../models/address.model.js";
import {
  createAddressSchema,
  updateAddressSchema,
} from "../validators/address.validator.js";

// Shared address payload for list / create / update / get-by-id
const formatAddressResponse = (address) => ({
  id: address._id,
  label: address.label,
  fullName: address.fullName,
  phoneNumber: address.phoneNumber,
  street: address.street,
  landmark: address.landmark,
  city: address.city,
  state: address.state,
  pincode: address.pincode,
  country: address.country,
  isDefault: address.isDefault,
  createdAt: address.createdAt,
  updatedAt: address.updatedAt,
});

// Clear isDefault on all other addresses for this user
const clearOtherDefaults = async (userId, exceptAddressId = null) => {
  const filter = { user: userId, isDefault: true };

  if (exceptAddressId) {
    filter._id = { $ne: exceptAddressId };
  }

  await Address.updateMany(filter, { isDefault: false });
};

export const getMyAddresses = async (req, res) => {
  try {
    // 1. Get authenticated user's ID from JWT middleware
    const userId = req.user.userId;

    // 2. Fetch all addresses for this user (default first, then recent)
    const addresses = await Address.find({ user: userId }).sort({
      isDefault: -1,
      updatedAt: -1,
    });

    // 3. Return formatted list
    return res.status(200).json({
      success: true,
      message: "Addresses fetched successfully",
      data: addresses.map(formatAddressResponse),
    });
  } catch (error) {
    console.error("Get my addresses error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const createAddress = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = createAddressSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const userId = req.user.userId;
    const data = validationResult.data;

    // 2. First address for this user must be the default
    const existingCount = await Address.countDocuments({ user: userId });
    const shouldBeDefault = existingCount === 0 || data.isDefault === true;

    // 3. If this will be default, clear any existing defaults
    if (shouldBeDefault) {
      await clearOtherDefaults(userId);
    }

    // 4. Create the address (user comes from JWT, not body)
    const address = await Address.create({
      user: userId,
      label: data.label,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      street: data.street,
      landmark: data.landmark ?? "",
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      country: data.country,
      isDefault: shouldBeDefault,
    });

    // 5. Return created address
    return res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: formatAddressResponse(address),
    });
  } catch (error) {
    console.error("Create address error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const getAddressById = async (req, res) => {
  try {
    // 1. Validate address id format
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address id",
      });
    }

    const userId = req.user.userId;

    // 2. Find address owned by this user
    const address = await Address.findOne({ _id: addressId, user: userId });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    // 3. Return address
    return res.status(200).json({
      success: true,
      message: "Address fetched successfully",
      data: formatAddressResponse(address),
    });
  } catch (error) {
    console.error("Get address by id error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const updateAddress = async (req, res) => {
  try {
    // 1. Validate address id format
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address id",
      });
    }

    // 2. Validate request body (at least one field required)
    const validationResult = updateAddressSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const userId = req.user.userId;
    const data = validationResult.data;

    // 3. Find address owned by this user
    const address = await Address.findOne({ _id: addressId, user: userId });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    // 4. Track whether this address was the default before mutation
    const wasDefault = address.isDefault === true;

    // 5. If setting as default, clear siblings first
    if (data.isDefault === true) {
      await clearOtherDefaults(userId, addressId);
    }

    // 6. Apply only fields that were provided
    if (data.label !== undefined) address.label = data.label;
    if (data.fullName !== undefined) address.fullName = data.fullName;
    if (data.phoneNumber !== undefined) address.phoneNumber = data.phoneNumber;
    if (data.street !== undefined) address.street = data.street;
    if (data.landmark !== undefined) address.landmark = data.landmark;
    if (data.city !== undefined) address.city = data.city;
    if (data.state !== undefined) address.state = data.state;
    if (data.pincode !== undefined) address.pincode = data.pincode;
    if (data.country !== undefined) address.country = data.country;
    if (data.isDefault !== undefined) address.isDefault = data.isDefault;

    // 7. Never leave the user with zero defaults when unchecking isDefault
    if (data.isDefault === false && wasDefault) {
      const sibling = await Address.findOne({
        user: userId,
        _id: { $ne: addressId },
      }).sort({ updatedAt: -1 });

      if (sibling) {
        sibling.isDefault = true;
        await sibling.save();
      } else {
        // Sole address must remain the default
        address.isDefault = true;
      }
    }

    await address.save();

    // 8. Return updated address
    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: formatAddressResponse(address),
    });
  } catch (error) {
    console.error("Update address error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    // 1. Validate address id format
    const { addressId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address id",
      });
    }

    const userId = req.user.userId;

    // 2. Find and delete address owned by this user
    const address = await Address.findOneAndDelete({
      _id: addressId,
      user: userId,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    // 3. If deleted address was default, promote the most recently updated sibling
    if (address.isDefault) {
      const nextDefault = await Address.findOne({ user: userId }).sort({
        updatedAt: -1,
      });

      if (nextDefault) {
        nextDefault.isDefault = true;
        await nextDefault.save();
      }
    }

    // 4. Confirm deletion (no data payload — same style as logout)
    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error("Delete address error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
