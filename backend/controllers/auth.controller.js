import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import otpEmailTemplate from "../mail/templates/otpEmailTemplate.js";
import { Otp } from "../models/otp.model.js";
import { User } from "../models/user.model.js";
import mailSender from "../utils/mailSender.js";
import {
  formatUserResponse,
  getCookieOptions,
} from "../utils/user.helper.js";
import {
  sendWhatsappOtp,
  verifyWhatsappOtp,
} from "../utils/whatsappOtpSender.js";
import {
  adminLoginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "../validators/auth.validator.js";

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

    // 3. Phone channel → WALoops owns generate + WhatsApp delivery (no local OTP hash)
    if (channel === "phone") {
      try {
        await sendWhatsappOtp(contact);
      } catch (deliveryError) {
        console.error("OTP delivery failed:", deliveryError.message);

        return res.status(502).json({
          success: false,
          message: "Failed to send OTP on WhatsApp. Please try again",
        });
      }

      console.log(`WhatsApp OTP requested | contact: ${contact}`);

      return res.status(200).json({
        success: true,
        message: "OTP sent successfully",
        data: {
          contact,
          channel,
          expiresInSeconds: OTP_EXPIRY_SECONDS,
        },
      });
    }

    // 4. Email channel → generate our own OTP, send via Brevo, then hash + save
    const plainOtp = crypto.randomInt(100000, 1000000).toString();

    try {
      await mailSender(
        contact,
        "Arzaid Elite Non Veg Project — Your OTP Code",
        otpEmailTemplate(plainOtp)
      );
    } catch (deliveryError) {
      console.error("OTP delivery failed:", deliveryError.message);

      return res.status(502).json({
        success: false,
        message: "Failed to send OTP email. Please try again",
      });
    }

    // 5. Hash the OTP before saving (never store plain OTP in DB)
    const otpHash = await bcrypt.hash(plainOtp, 12);

    // 6. Set OTP expiry time (5 minutes from now)
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

    // 7. Delete any old OTPs for the same contact so only the latest OTP is valid
    await Otp.deleteMany({ contact });

    // 8. Save the new OTP document in the database
    await Otp.create({
      contact,
      channel,
      otpHash,
      expiresAt,
      attempts: 0,
    });

    // 9. Dev helper — still log email OTP locally
    console.log(
      `OTP sent | channel: ${channel} | contact: ${contact} | otp: ${plainOtp}`
    );

    // 10. Send success response (do not return the plain OTP)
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

    // 3. Phone channel → verify with WALoops (they own the OTP)
    if (channel === "phone") {
      let verifyResult;

      try {
        verifyResult = await verifyWhatsappOtp(contact, otp);
      } catch (verifyError) {
        console.error("WhatsApp OTP verify failed:", verifyError.message);

        return res.status(502).json({
          success: false,
          message: "Failed to verify WhatsApp OTP. Please try again",
        });
      }

      if (!verifyResult.verified) {
        const errorText = (verifyResult.error || "").toLowerCase();

        if (
          verifyResult.statusCode === 429 ||
          errorText.includes("too many")
        ) {
          return res.status(429).json({
            success: false,
            message: "Too many invalid attempts",
          });
        }

        if (errorText.includes("expired")) {
          return res.status(400).json({
            success: false,
            message: "OTP expired",
          });
        }

        return res.status(400).json({
          success: false,
          message: "Invalid OTP",
        });
      }
    } else {
      // 4. Email channel → find latest OTP in our DB
      const otpDocument = await Otp.findOne({ contact, channel }).sort({
        createdAt: -1,
      });

      if (!otpDocument) {
        return res.status(400).json({
          success: false,
          message: "OTP not found. Please request a new OTP",
        });
      }

      // 5. Check if OTP has expired
      if (otpDocument.expiresAt.getTime() < Date.now()) {
        await Otp.deleteMany({ contact });

        return res.status(400).json({
          success: false,
          message: "OTP expired",
        });
      }

      // 6. Check brute-force attempts limit
      if (otpDocument.attempts >= MAX_OTP_ATTEMPTS) {
        await Otp.deleteMany({ contact });

        return res.status(429).json({
          success: false,
          message: "Too many invalid attempts",
        });
      }

      // 7. Compare plain OTP with hashed OTP stored in DB
      const isOtpValid = await bcrypt.compare(otp, otpDocument.otpHash);

      if (!isOtpValid) {
        otpDocument.attempts += 1;
        await otpDocument.save();

        return res.status(400).json({
          success: false,
          message: "Invalid OTP",
        });
      }
    }

    // 8. Find existing user or create a new customer account (OTP login = register + login)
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

    // 9. Generate JWT token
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

    // 10. Set JWT in httpOnly cookie (lax/secure tuned for local vs production)
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 11. Delete used email OTP so it cannot be reused (phone OTPs live on WALoops)
    if (channel === "email") {
      await Otp.deleteMany({ contact });
    }

    // 12. Send success response without exposing password
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Verify OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const adminLogin = async (req, res) => {
  try {
    // 1. Validate request body
    const validationResult = adminLoginSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const { email, password } = validationResult.data;
    const normalizedEmail = email.toLowerCase();

    // 2. Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    // 3. Missing user or no password set — same message (no email enumeration)
    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 4. Compare password with hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 5. Only admins can use this login
    if (user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can log in here",
      });
    }

    // 6. Generate JWT token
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

    // 7. Set JWT in httpOnly cookie (same options as verifyOtp)
    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });

    // 8. Return success without exposing password
    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: formatUserResponse(user),
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const logout = async (req, res) => {
  try {
    // 1. Clear the JWT cookie (options must match the ones used while setting it)
    res.clearCookie("token", getCookieOptions());

    // 2. Return successful logout response
    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
