import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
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
      channel: "phone",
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
    <section className="flex min-h-screen w-full items-center justify-center bg-neutral-50 px-4 py-10 sm:py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            Welcome to Arzaid Elite Non Veg Project
          </h1>
          <p className="mt-2 text-sm text-neutral-500 sm:text-base">
            Login with your phone or email OTP
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleSendOtp)}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-black/2 sm:p-8"
        >
          <div className="space-y-2">
            <p className="text-sm font-medium text-neutral-800">
              Login with
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setValue("channel", "phone", { shouldValidate: true })
                }
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                  selectedChannel === "phone"
                    ? "border-neutral-900 bg-neutral-50"
                    : "border-neutral-200 hover:border-neutral-400",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-lg",
                    selectedChannel === "phone"
                      ? "bg-neutral-900 text-white"
                      : "bg-neutral-100 text-neutral-600",
                  )}
                >
                  <Phone size={18} />
                </span>
                <span className="text-sm font-medium text-neutral-900">
                  Phone
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setValue("channel", "email", { shouldValidate: true })
                }
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 text-left transition-colors",
                  selectedChannel === "email"
                    ? "border-neutral-900 bg-neutral-50"
                    : "border-neutral-200 hover:border-neutral-400",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-10 items-center justify-center rounded-lg",
                    selectedChannel === "email"
                      ? "bg-neutral-900 text-white"
                      : "bg-neutral-100 text-neutral-600",
                  )}
                >
                  <Mail size={18} />
                </span>
                <span className="text-sm font-medium text-neutral-900">
                  Email
                </span>
              </button>
            </div>

            {errors.channel?.message && (
              <p className="text-sm text-red-600">{errors.channel.message}</p>
            )}
          </div>

          <Input
            label={selectedChannel === "email" ? "Email address" : "Phone number"}
            placeholder={
              selectedChannel === "email"
                ? "you@example.com"
                : "9876543210"
            }
            error={errors.contact?.message}
            {...register("contact")}
          />

          <input type="hidden" {...register("channel")} />

          <p className="text-xs text-neutral-500">
            {selectedChannel === "phone"
              ? "OTP will arrive on WhatsApp. Make sure this number has WhatsApp."
              : "OTP will be sent to your email address."}
          </p>

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Sending OTP..." : "Send OTP"}
          </Button>
        </form>
      </div>
    </section>
  );
}
