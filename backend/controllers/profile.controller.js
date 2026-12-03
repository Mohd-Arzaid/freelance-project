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

    const { fullName, email, phoneNumber } = validationResult.data;
    const userId = req.user.userId;

    // 2. Find user
    const existingUser = await User.findById(userId);

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 3. If email is provided and changed — ensure it is not used by another user
    if (email !== undefined) {
      const normalizedEmail = email.toLowerCase();

      if (normalizedEmail !== (existingUser.email || "")) {
        const emailTaken = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: userId },
        });

        if (emailTaken) {
          return res.status(409).json({
            success: false,
            message: "Email is already linked to another account",
          });
        }

        existingUser.email = normalizedEmail;
      }
    }

    // 4. If phoneNumber is provided and changed — ensure it is not used by another user
    if (phoneNumber !== undefined) {
      if (phoneNumber !== (existingUser.phoneNumber || "")) {
        const phoneTaken = await User.findOne({
          phoneNumber,
          _id: { $ne: userId },
        });

        if (phoneTaken) {
          return res.status(409).json({
            success: false,
            message: "Phone number is already linked to another account",
          });
        }

        existingUser.phoneNumber = phoneNumber;
      }
    }

    // 5. Update fullName
    existingUser.fullName = fullName;
    await existingUser.save();

    // 6. Return updated profile without exposing password
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: formatUserResponse(existingUser),
    });
  } catch (error) {
    console.error("Update profile error:", error);

    // Mongo duplicate key (sparse unique indexes on email / phoneNumber)
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number is already linked to another account",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
