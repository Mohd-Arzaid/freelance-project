import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import FrontendLayout from "@/pages/FrontendLayout";
import { updateProfileSchema } from "@/schemas/profile.schema";
import { updateProfile } from "@/api-services/profile.service";
import { useAuthStore } from "@/store/auth.store";

export default function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: user?.fullName || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
    },
  });

  useEffect(() => {
    reset({
      fullName: user?.fullName || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
    });
  }, [user, reset]);

  const handleUpdateProfile = async (data) => {
    try {
      const response = await updateProfile(data);

      toast.success(response?.message || "Profile updated successfully");

      if (response?.data) {
        setUser(response.data);
      }

      navigate("/", { replace: true });
    } catch (error) {
      console.error(
        "UPDATE PROFILE API ERROR............",
        error.response?.data || error.message,
      );

      const errorMessage =
        error.response?.data?.errors?.[0] ||
        error.response?.data?.message ||
        error.message ||
        "Failed to update profile. Please try again.";

      toast.error(errorMessage);
    }
  };

  return (
    <FrontendLayout>
        <section className="mx-auto w-full max-w-3xl py-12 sm:py-16">
          <div className="mb-10 text-center sm:text-left">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Your details
            </h1>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Keep your name, email, and phone up to date for delivery.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              <Link
                to="/orders"
                className="inline-flex h-10 items-center rounded-lg border border-[#eddee1] bg-white px-4 text-sm font-semibold text-[#281c20] transition hover:border-[#d32323] hover:text-[#d32323]"
              >
                My Orders
              </Link>
              <Link
                to="/addresses"
                className="inline-flex h-10 items-center rounded-lg border border-[#eddee1] bg-white px-4 text-sm font-semibold text-[#281c20] transition hover:border-[#d32323] hover:text-[#d32323]"
              >
                Addresses
              </Link>
            </div>
          </div>

      <form onSubmit={handleSubmit(handleUpdateProfile)} className="space-y-6">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
              <FiUser size={20} />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Personal information
            </h2>
          </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Full name"
                  placeholder="Your full name"
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />
              </div>

              <Input
                label="Email"
                type="email"
                placeholder={user?.email ? user.email : "Add email"}
                error={errors.email?.message}
                {...register("email")}
              />

              <Input
                label="Phone number"
                placeholder={
                  user?.phoneNumber ? user.phoneNumber : "Add phone number"
                }
                inputMode="numeric"
                error={errors.phoneNumber?.message}
                {...register("phoneNumber")}
              />
            </div>
          </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to="/"
            className="inline-flex h-12 items-center justify-center px-4 text-sm font-semibold text-foreground hover:underline"
          >
            Back to home
          </Link>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save details"}
          </Button>
        </div>
      </form>
        </section>
    </FrontendLayout>
  );
}
