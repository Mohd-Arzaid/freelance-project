import { z } from "zod";

export const sendOtpSchema = z
  .object({
    contact: z.string().trim().min(1, "Contact is required"),

    channel: z.enum(["email", "phone"], {
      error: (issue) =>
        issue.input === undefined
          ? "Please select a channel (email or phone)"
          : "Invalid channel. Select email or phone",
    }),
  })
  .superRefine((data, validationContext) => {
    const { contact, channel } = data;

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
  });
