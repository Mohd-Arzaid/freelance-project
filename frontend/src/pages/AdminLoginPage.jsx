import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { adminLoginSchema } from "@/schemas/admin.schema";
import { adminLogin } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";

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
      <div className="flex min-h-[70vh] w-full items-center justify-center bg-background px-4">
        <p className="text-sm text-muted-foreground">Checking session...</p>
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
    <section className="flex min-h-[70vh] w-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground">Admin Login</h1>
          <p className="mt-3 text-muted-foreground">
            Login with your email and password to manage the admin panel.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(handleAdminLogin)}
          className="mt-8 space-y-5"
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

          <Button type="submit" fullWidth disabled={isSubmitting}>
            {isSubmitting ? "Please wait..." : "Login"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Customer account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary hover:underline"
          >
            Login with OTP
          </Link>
        </p>
      </div>
    </section>
  );
}
