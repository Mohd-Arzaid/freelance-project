import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Otp } from "../models/otp.model.js";
import { User } from "../models/user.model.js";
import {
  sendOtpSchema,
  verifyOtpSchema,
} from "../validators/user.validator.js";

const OTP_EXPIRY_SECONDS = 300; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;

export const sendOtp = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = sendOtpSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const { channel } = validationResult.data;

    // 2. Normalize contact (email → lowercase, phone stays trimmed)
    const contact =
      channel === "email"
        ? validationResult.data.contact.toLowerCase()
        : validationResult.data.contact;

    // 3. Generate a 6-digit OTP (crypto.randomInt — cryptographically secure)
    const plainOtp = crypto.randomInt(100000, 1000000).toString();

    // 4. Hash the OTP before saving (never store plain OTP in DB)
    const otpHash = await bcrypt.hash(plainOtp, 12);

    // 5. Set OTP expiry time (5 minutes from now)
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

    // 6. Delete any old OTPs for the same contact so only the latest OTP is valid
    await Otp.deleteMany({ contact });

    // 7. Save the new OTP document in the database
    await Otp.create({
      contact,
      channel,
      otpHash,
      expiresAt,
      attempts: 0,
    });

    // 8. Dev delivery — log OTP to console (replace with SMS/email provider later)
    console.log(
      `OTP sent | channel: ${channel} | contact: ${contact} | otp: ${plainOtp}`
    );

    // 9. Send success response (do not return the plain OTP)
    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      data: {
        contact,
        channel,
        expiresInSeconds: OTP_EXPIRY_SECONDS,
      },
    });
  } catch (error) {
    console.error("Send OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = verifyOtpSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const { channel, otp } = validationResult.data;

    // 2. Normalize contact (email → lowercase, phone stays trimmed)
    const contact =
      channel === "email"
        ? validationResult.data.contact.toLowerCase()
        : validationResult.data.contact;

    // 3. Find the latest OTP for this contact + channel
    const otpDocument = await Otp.findOne({ contact, channel }).sort({
      createdAt: -1,
    });

    if (!otpDocument) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP",
      });
    }

    // 4. Check if OTP has expired
    if (otpDocument.expiresAt.getTime() < Date.now()) {
      await Otp.deleteMany({ contact });

      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    // 5. Check brute-force attempts limit
    if (otpDocument.attempts >= MAX_OTP_ATTEMPTS) {
      await Otp.deleteMany({ contact });

      return res.status(429).json({
        success: false,
        message: "Too many invalid attempts",
      });
    }

    // 6. Compare plain OTP with hashed OTP stored in DB
    const isOtpValid = await bcrypt.compare(otp, otpDocument.otpHash);

    if (!isOtpValid) {
      otpDocument.attempts += 1;
      await otpDocument.save();

      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // 7. Find existing user or create a new customer account (OTP login = register + login)
    const userQuery =
      channel === "email" ? { email: contact } : { phoneNumber: contact };

    let user = await User.findOne(userQuery);

    if (!user) {
      user = await User.create({
        ...(channel === "email"
          ? { email: contact }
          : { phoneNumber: contact }),
        role: "customer",
        isVerified: true,
      });
    } else if (!user.isVerified) {
      user.isVerified = true;
      await user.save();
    }

    // 8. Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // 9. Set JWT in httpOnly cookie (lax/secure tuned for local vs production)
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 10. Delete used OTP so it cannot be reused
    await Otp.deleteMany({ contact });

    // 11. Send success response without exposing password
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        profile: user.profile,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error("Verify OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
