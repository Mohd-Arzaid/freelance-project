import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    // User's email or phone number that receives the OTP (used to find and verify the OTP later)
    contact: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // Channel tells us the medium through which the otp is sent (medium can be email or phone SMS)
    channel: {
      type: String,
      enum: ["email", "phone"],
      required: true,
    },

    // Hashed OTP -> never store plain OTP in DB
    otpHash: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    // Brute-force protection
    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// this index is used to automatically delete expired OTP documents from the database
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Otp = mongoose.model("Otp", otpSchema);
