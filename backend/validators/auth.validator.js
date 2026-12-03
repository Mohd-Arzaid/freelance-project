import { z } from "zod";

export const contactChannelSchema = z.object({
  // Email address or phone number where OTP was sent
  contact: z.string().trim().min(1, "Contact is required"),

  // Medium used to send OTP — must be either email or phone
  channel: z.enum(["email", "phone"], {
    error: (issue) =>
      issue.input === undefined
        ? "Please select a channel (email or phone)"
        : "Invalid channel. Select email or phone",
  }),
});

// Extra check: contact format must match the selected channel
export const refineContactByChannel = (data, validationContext) => {
  const { contact, channel } = data;

  // If channel is email, contact must be a valid email address
  if (channel === "email") {
    const emailResult = z.email().safeParse(contact);

    if (!emailResult.success) {
      validationContext.addIssue({
        code: "custom",
        path: ["contact"],
        message: "Please enter a valid email address",
      });
    }

    return;
  }

  // If channel is phone, contact must be a valid phone number (10–15 digits, optional +)
  if (channel === "phone") {
    const isValidPhone = /^\+?[0-9]{10,15}$/.test(contact);

    if (!isValidPhone) {
      validationContext.addIssue({
        code: "custom",
        path: ["contact"],
        message: "Invalid phone number",
      });
    }
  }
};

// Validates the request body for Send OTP API
export const sendOtpSchema = contactChannelSchema.superRefine(
  refineContactByChannel
);

// Validates the request body for Verify OTP API
export const verifyOtpSchema = contactChannelSchema
  .extend({
    // 6-digit OTP entered by the user
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "OTP must be a 6-digit number"),
  })
  .superRefine(refineContactByChannel);

// Validates the request body for Admin Login API (email + password)
export const adminLoginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

