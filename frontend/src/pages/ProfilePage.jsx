import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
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
    <section className="flex min-h-screen w-full items-center justify-center bg-neutral-50 px-4 py-10 sm:py-12">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
            Edit profile
          </h1>
          <p className="mt-2 text-sm text-neutral-500 sm:text-base">
            Complete your name, email, and phone number
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleUpdateProfile)}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-black/2 sm:p-8"
        >
          <Input
            label="Full name"
            placeholder="Your full name"
            error={errors.fullName?.message}
            {...register("fullName")}
          />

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

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save profile"}
          </Button>

          <Link
            to="/"
            className="block text-center text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            Back to home
          </Link>
        </form>
      </div>
    </section>
  );
}
