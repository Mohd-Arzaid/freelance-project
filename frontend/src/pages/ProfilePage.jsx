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
    },
  });

  useEffect(() => {
    reset({
      fullName: user?.fullName || "",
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
            Update your display name for Arzaid Elite Non Veg Project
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

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
            <p>
              <span className="font-medium text-neutral-900">Email:</span>{" "}
              {user?.email || "—"}
            </p>
            <p className="mt-1">
              <span className="font-medium text-neutral-900">Phone:</span>{" "}
              {user?.phoneNumber || "—"}
            </p>
          </div>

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
