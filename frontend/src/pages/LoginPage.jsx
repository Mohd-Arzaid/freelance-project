import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiPhone } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import FrontendLayout from "@/pages/FrontendLayout";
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
    <FrontendLayout>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="flex min-h-[70vh] items-center justify-center py-16">
          <div className="w-full max-w-md">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-foreground">
                Welcome Back
              </h1>
              <p className="mt-3 text-muted-foreground">
                Sign in with phone or email OTP to continue shopping.
              </p>
            </div>

        <form
          onSubmit={handleSubmit(handleSendOtp)}
          className="mt-8 space-y-5"
        >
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
                    ? "border-primary bg-surface"
                    : "border-border hover:border-primary/40",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full",
                    selectedChannel === "email"
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-primary",
                  )}
                >
                  <FiMail size={18} />
                </span>
                <span className="text-sm font-medium text-foreground">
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
                    ? "border-primary bg-surface"
                    : "border-border hover:border-primary/40",
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full",
                    selectedChannel === "phone"
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface text-primary",
                  )}
                >
                  <FiPhone size={18} />
                </span>
                <span className="text-sm font-medium text-foreground">
                  Phone
                </span>
              </button>
            </div>

            {errors.channel?.message && (
              <p className="text-sm text-destructive">{errors.channel.message}</p>
            )}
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

          <p className="text-sm leading-5 text-muted-foreground">
            {selectedChannel === "phone"
              ? "OTP will be sent to your WhatsApp. Make sure this number has WhatsApp."
              : "OTP will be sent to your email address."}
          </p>

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Sending OTP..." : "Send OTP"}
          </Button>
        </form>

            <p className="mt-8 text-center text-sm text-muted-foreground">
              Admin access?{" "}
              <Link
                to="/admin/login"
                className="font-semibold text-foreground hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </section>
      </div>
    </FrontendLayout>
  );
}
