import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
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
    <section className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Edit profile
          </h1>
          <p className="mt-2 text-muted-foreground">
            Complete your name, email, and phone number.
          </p>
        </div>

        <form onSubmit={handleSubmit(handleUpdateProfile)} className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
                <FiUser size={20} />
              </span>
              <h2 className="text-lg font-semibold text-foreground">
                Personal Information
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
              className="inline-flex h-12 items-center justify-center px-4 text-sm font-semibold text-primary hover:underline"
            >
              Back to account
            </Link>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save profile"}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
