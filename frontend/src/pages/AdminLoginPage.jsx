import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Input from "@/components/ui/input";
import { adminLoginSchema } from "@/schemas/admin.schema";
import { adminLogin } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading);
  const setUser = useAuthStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Already logged-in admin — login form mat dikhao
  if (isAuthLoading) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-background px-4">
        <p className="text-sm text-[#594950]">Checking session...</p>
      </div>
    );
  }

  if (user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  const handleAdminLogin = async (data) => {
    try {
      const response = await adminLogin(data);

      toast.success(response?.message || "Login successful!");

      if (response?.data) {
        setUser(response.data);
      }

      navigate("/admin", { replace: true });
    } catch (error) {
      console.error(
        "ADMIN LOGIN API ERROR............",
        error.response?.data || error.message,
      );

      const errorMessage =
        error.response?.data?.errors?.[0] ||
        error.response?.data?.message ||
        error.message ||
        "Failed to login. Please try again.";

      toast.error(errorMessage);
    }
  };

  return (
    <section className="flex min-h-dvh w-full items-center justify-center bg-background px-4 py-16 sm:py-20">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-xl font-semibold text-[#281c20] sm:text-2xl">
            Admin Login
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#594950]">
            Login with your email and password to manage the admin panel.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleAdminLogin)}
          className="space-y-5"
        >
          <Input
            label="Email"
            type="email"
            placeholder="admin@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />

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
            {isSubmitting ? "Please wait..." : "Login"}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-[#594950]">
          Customer account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#d32323] transition hover:underline"
          >
            Login with OTP
          </Link>
        </p>
      </div>
    </section>
  );
}
