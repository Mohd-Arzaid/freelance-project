import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiPhone } from "react-icons/fi";
import toast from "react-hot-toast";

import AuthShopShell from "@/components/auth/AuthShopShell";
import Input from "@/components/ui/input";
import { sendOtpSchema } from "@/schemas/auth.schema";
import { sendOtp } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const navigate = useNavigate();
  const setPendingAuth = useAuthStore((state) => state.setPendingAuth);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(sendOtpSchema),
    defaultValues: {
      contact: "",
      channel: "email",
    },
  });

  const selectedChannel = watch("channel");

  const handleSendOtp = async (data) => {
    try {
      const response = await sendOtp(data);

      toast.success(response?.message || "OTP sent successfully!");

      setPendingAuth({
        contact: data.contact,
        channel: data.channel,
      });

      navigate("/verify-otp");
    } catch (error) {
      console.error(
        "SEND OTP API ERROR............",
        error.response?.data || error.message,
      );

      const errorMessage =
        error.response?.data?.errors?.[0] ||
        error.response?.data?.message ||
        error.message ||
        "Failed to send OTP. Please try again.";

      toast.error(errorMessage);
    }
  };

  return (
    <AuthShopShell
      title="Welcome back"
      subtitle="Sign in with phone or email OTP to continue shopping."
      footer={
        <p className="text-sm text-[#594950]">
          Admin access?{" "}
          <Link
            to="/admin/login"
            className="font-semibold text-[#d32323] transition hover:underline"
          >
            Sign in here
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(handleSendOtp)} className="space-y-5">
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setValue("channel", "email", { shouldValidate: true })
              }
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                selectedChannel === "email"
                  ? "border-[#d32323] bg-[#fff0f2]"
                  : "border-[#eddee1] hover:border-[#d32323]/40",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full",
                  selectedChannel === "email"
                    ? "bg-[#d32323] text-white"
                    : "bg-[#fff0f2] text-[#d32323]",
                )}
              >
                <FiMail size={18} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#281c20]">
                Email
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setValue("channel", "phone", { shouldValidate: true })
              }
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors",
                selectedChannel === "phone"
                  ? "border-[#d32323] bg-[#fff0f2]"
                  : "border-[#eddee1] hover:border-[#d32323]/40",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full",
                  selectedChannel === "phone"
                    ? "bg-[#d32323] text-white"
                    : "bg-[#fff0f2] text-[#d32323]",
                )}
              >
                <FiPhone size={18} aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-[#281c20]">
                Phone
              </span>
            </button>
          </div>

          {errors.channel?.message ? (
            <p className="text-sm text-destructive">{errors.channel.message}</p>
          ) : null}
        </div>

        <Input
          label={
            selectedChannel === "email" ? "Email address" : "Phone number"
          }
          placeholder={
            selectedChannel === "email" ? "you@example.com" : "9876543210"
          }
          error={errors.contact?.message}
          {...register("contact")}
        />

        <input type="hidden" {...register("channel")} />

        <p className="text-sm leading-5 text-[#594950]">
          {selectedChannel === "phone"
            ? "OTP will be sent to your WhatsApp. Make sure this number has WhatsApp."
            : "OTP will be sent to your email address."}
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "inline-flex h-12 w-full items-center justify-center rounded-lg px-7 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition",
            isSubmitting
              ? "cursor-not-allowed bg-[#d32323]/60"
              : "cursor-pointer bg-[#d32323] hover:bg-[#b71c1c]",
          )}
        >
          {isSubmitting ? "Sending OTP..." : "Send OTP"}
        </button>
      </form>
    </AuthShopShell>
  );
}
