import bcrypt from "bcrypt";
import crypto from "crypto";
import { Otp } from "../models/otp.model.js";
import { sendOtpSchema } from "../validators/user.validator.js";

const OTP_EXPIRY_SECONDS = 300; // 5 minutes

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
