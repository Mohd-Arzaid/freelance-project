import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthShopShell from "@/components/auth/AuthShopShell";
import Input from "@/components/ui/input";
import { verifyOtpSchema } from "@/schemas/auth.schema";
import { verifyOtp } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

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
    <AuthShopShell
      title="Verify OTP"
      subtitle={
        <>
          Enter the 6-digit code sent to{" "}
          <span className="font-semibold text-[#d32323]">{pendingContact}</span>
        </>
      }
    >
      <form onSubmit={handleSubmit(handleVerifyOtp)} className="space-y-5">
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

        {import.meta.env.DEV ? (
          <p className="text-xs text-[#594950]">
            For development, copy the OTP from the backend terminal if needed.
          </p>
        ) : null}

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
          {isSubmitting ? "Verifying..." : "Verify & continue"}
        </button>

        <p className="text-center text-sm text-[#594950]">
          Wrong number or email?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#d32323] transition hover:underline"
          >
            Go back
          </Link>
        </p>
      </form>
    </AuthShopShell>
  );
}
