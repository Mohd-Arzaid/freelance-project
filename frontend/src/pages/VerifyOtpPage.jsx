import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import FrontendLayout from "@/pages/FrontendLayout";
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
    <FrontendLayout>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="flex min-h-[70vh] items-center justify-center py-16">
          <div className="w-full max-w-md">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-foreground">Verify OTP</h1>
              <p className="mt-3 text-muted-foreground">
                Enter the 6-digit code sent to{" "}
                <span className="font-medium text-foreground">
                  {pendingContact}
                </span>
              </p>
            </div>

            <form
              onSubmit={handleSubmit(handleVerifyOtp)}
              className="mt-8 space-y-5"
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

              {import.meta.env.DEV ? (
                <p className="text-xs text-muted-foreground">
                  For development, copy the OTP from the backend terminal if
                  needed.
                </p>
              ) : null}

              <Button type="submit" fullWidth disabled={isSubmitting}>
                {isSubmitting ? "Verifying..." : "Verify & continue"}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Wrong number or email?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-foreground hover:underline"
                >
                  Go back
                </Link>
              </p>
            </form>
          </div>
        </section>
      </div>
    </FrontendLayout>
  );
}
