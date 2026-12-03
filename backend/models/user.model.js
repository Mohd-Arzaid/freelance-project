import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
      // sparse unique -> email optional for phone-OTP users, but unique when present
    },

    phoneNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      // sparse unique -> phone optional for email-OTP users, but unique when present
    },

    // Password is optional for customer/rider because they are using OTP-based authentication , but for admin we need to set a password
    password: {
      type: String,
    },

    role: {
      type: String,
      enum: ["customer", "admin", "rider"],
      default: "customer",
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    profile: {
      profilePhoto: {
        type: String, // Cloudinary URL
        default: "",
      },
    },

    // Rider Onboarding fields structure -> these fields are filled during rider onboarding
    riderDetails: {
      city: {
        type: String,
        trim: true,
        default: "",
      },
      pincode: {
        type: String,
        trim: true,
        default: "",
      },
      bikeNumber: {
        type: String,
        trim: true,
        default: "",
      },
      kycStatus: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
      },
    },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
