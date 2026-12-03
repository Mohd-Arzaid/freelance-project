import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import { logout } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const response = await logout();

      clearUser();
      toast.success(response?.message || "Logged out successfully");
      navigate("/login", { replace: true });
    } catch (error) {
      console.error(
        "LOGOUT API ERROR............",
        error.response?.data || error.message,
      );

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to logout. Please try again.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <section className="flex min-h-screen w-full items-center justify-center bg-neutral-50 px-4 py-10">
      <div className="w-full max-w-lg space-y-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm shadow-black/2 sm:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
            Login successful
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            Auth OTP flow is working. You are logged in as a customer.
          </p>
        </div>

        <div className="space-y-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
          <p>
            <span className="font-medium text-neutral-900">Name:</span>{" "}
            {user?.fullName || "Add name"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Email:</span>{" "}
            {user?.email || "Add email"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Phone:</span>{" "}
            {user?.phoneNumber || "Add phone number"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Role:</span>{" "}
            {user?.role || "—"}
          </p>
        </div>

        <div className="space-y-3">
          <Link to="/profile" className="block">
            <Button type="button" fullWidth>
              Edit profile
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            fullWidth
            disabled={isLoggingOut}
            onClick={handleLogout}
          >
            {isLoggingOut ? "Logging out..." : "Logout"}
          </Button>
        </div>
      </div>
    </section>
  );
}
