import { User } from "../models/user.model.js";
import { formatUserResponse } from "../utils/user.helper.js";
import { updateProfileSchema } from "../validators/profile.validator.js";

export const getMyProfile = async (req, res) => {
  try {
    // 1. Get authenticated user's ID from JWT middleware
    const userId = req.user.userId;

    // 2. Find user in database
    const existingUser = await User.findById(userId);

    // 3. Check if user exists
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 4. Return user profile without exposing the password
    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: formatUserResponse(existingUser),
    });
  } catch (error) {
    console.error("Get my profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = updateProfileSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const { fullName } = validationResult.data;
    const userId = req.user.userId;

    // 2. Find and update user
    const existingUser = await User.findById(userId);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 3. Update fullName
    existingUser.fullName = fullName;
    await existingUser.save();

    // 4. Return updated profile without exposing password
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: formatUserResponse(existingUser),
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
