import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { FiUser } from "react-icons/fi";
import toast from "react-hot-toast";

import Input from "@/components/ui/input";
import ProfileAccountHeader from "@/components/profile/ProfileAccountHeader";
import ProfileQuickLinks from "@/components/profile/ProfileQuickLinks";
import ProfileSignOut from "@/components/profile/ProfileSignOut";
import FrontendLayout from "@/pages/FrontendLayout";
import { updateProfileSchema } from "@/schemas/profile.schema";
import { updateProfile } from "@/api-services/profile.service";
import useLogout from "@/hooks/useLogout";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const { handleLogout, isLoggingOut } = useLogout({ redirectTo: "/" });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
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
        reset({
          fullName: response.data.fullName || "",
          email: response.data.email || "",
          phoneNumber: response.data.phoneNumber || "",
        });
      }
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

  const handleResetForm = () => {
    reset({
      fullName: user?.fullName || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
    });
  };

  return (
    <FrontendLayout>
      <section className="py-8 sm:py-10" aria-labelledby="profilePageTitle">
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1
              id="profilePageTitle"
              className="text-xl font-semibold text-foreground sm:text-2xl"
            >
              My Profile
            </h1>
            <p className="mt-1 text-sm text-[#594950]">
              Manage your account details for faster checkout
            </p>
          </div>
          <nav
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="transition hover:underline">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Profile</span>
          </nav>
        </div>

        <div className="space-y-5 sm:space-y-6">
          <ProfileAccountHeader user={user} />
          <ProfileQuickLinks />

          <form
            onSubmit={handleSubmit(handleUpdateProfile)}
            className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6"
          >
            <div className="mb-6 flex items-center gap-3 border-b border-[#eddee1] pb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff0f2] text-[#d32323]">
                <FiUser size={20} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-[#281c20]">
                  Personal information
                </h2>
                <p className="mt-0.5 text-sm text-[#594950]">
                  Keep your name, email, and phone up to date for delivery.
                </p>
              </div>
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

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {isDirty ? (
                <button
                  type="button"
                  onClick={handleResetForm}
                  disabled={isSubmitting}
                  className="inline-flex h-12 cursor-pointer items-center justify-center px-4 text-sm font-semibold text-[#594950] transition hover:text-[#281c20] disabled:opacity-60"
                >
                  Cancel
                </button>
              ) : null}

              <button
                type="submit"
                disabled={!isDirty || isSubmitting}
                className={cn(
                  "inline-flex h-12 items-center justify-center rounded-lg px-7 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition",
                  !isDirty || isSubmitting
                    ? "cursor-not-allowed bg-[#d32323]/60"
                    : "cursor-pointer bg-[#d32323] hover:bg-[#b71c1c]",
                )}
              >
                {isSubmitting ? "Saving..." : "Save details"}
              </button>
            </div>
          </form>

          <ProfileSignOut
            onSignOut={handleLogout}
            isLoggingOut={isLoggingOut}
          />
        </div>
      </section>
    </FrontendLayout>
  );
}
