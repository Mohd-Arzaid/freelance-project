import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { verifyOtpSchema } from "@/schemas/auth.schema";
import { verifyOtp } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";

export default function VerifyOtpPage() {
  const navigate = useNavigate();

  const pendingContact = useAuthStore((state) => state.pendingContact);
  const pendingChannel = useAuthStore((state) => state.pendingChannel);
  const setUser = useAuthStore((state) => state.setUser);
  const clearPendingAuth = useAuthStore((state) => state.clearPendingAuth);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      contact: pendingContact || "",
      channel: pendingChannel || "phone",
      otp: "",
    },
  });

  useEffect(() => {
    if (!pendingContact) {
      navigate("/login", { replace: true });
      return;
    }

    setValue("contact", pendingContact);
    setValue("channel", pendingChannel);
  }, [pendingContact, pendingChannel, navigate, setValue]);

  const handleVerifyOtp = async (data) => {
    try {
      const response = await verifyOtp(data);

      toast.success(response?.message || "Login successful!");

      if (response?.data) {
        setUser(response.data);
      }

      clearPendingAuth();
      navigate("/", { replace: true });
    } catch (error) {
      console.error(
        "VERIFY OTP API ERROR............",
        error.response?.data || error.message,
      );

      const errorMessage =
        error.response?.data?.errors?.[0] ||
        error.response?.data?.message ||
        error.message ||
        "Failed to verify OTP. Please try again.";

      toast.error(errorMessage);
    }
  };

  if (!pendingContact) {
    return null;
  }

  return (
    <section className="flex min-h-screen w-full items-center justify-center bg-neutral-50 px-4 py-10 sm:py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            Verify OTP
          </h1>
          <p className="mt-2 text-sm text-neutral-500 sm:text-base">
            Enter the 6-digit code sent to{" "}
            <span className="font-medium text-neutral-800">{pendingContact}</span>
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleVerifyOtp)}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-black/2 sm:p-8"
        >
          <input type="hidden" {...register("contact")} />
          <input type="hidden" {...register("channel")} />

          <Input
            label="OTP"
            placeholder="Enter 6-digit OTP"
            inputMode="numeric"
            maxLength={6}
            error={errors.otp?.message}
            {...register("otp")}
          />

          <p className="text-xs text-neutral-500">
            For development, copy the OTP from the backend terminal.
          </p>

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Verifying..." : "Verify & Login"}
          </Button>

          <p className="text-center text-sm text-neutral-500">
            Wrong number or email?{" "}
            <Link
              to="/login"
              className="font-medium text-neutral-900 hover:underline"
            >
              Go back
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}
