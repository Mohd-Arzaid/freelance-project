import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMapPin, FiUser } from "react-icons/fi";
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
    <section className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Your account
          </h1>
          <p className="mt-2 text-muted-foreground">
            You are logged in. Manage your profile, addresses, or sign out
            anytime.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
              <FiUser size={20} />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Profile summary
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <p className="mb-1 text-muted-foreground">Name</p>
              <p className="font-medium text-foreground">
                {user?.fullName || (
                  <span className="text-muted-foreground">Add name</span>
                )}
              </p>
            </div>
            <div>
              <p className="mb-1 text-muted-foreground">Email</p>
              <p className="font-medium text-foreground">
                {user?.email || (
                  <span className="text-muted-foreground">Add email</span>
                )}
              </p>
            </div>
            <div>
              <p className="mb-1 text-muted-foreground">Phone</p>
              <p className="font-medium text-foreground">
                {user?.phoneNumber || (
                  <span className="text-muted-foreground">Add phone number</span>
                )}
              </p>
            </div>
            <div>
              <p className="mb-1 text-muted-foreground">Role</p>
              <p className="font-medium text-foreground">{user?.role || "—"}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="mb-4 flex items-center gap-3 border-b border-border pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
              <FiMapPin size={20} />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Saved addresses
            </h2>
          </div>

          <p className="text-sm text-muted-foreground">
            Add Home, Work, or Other delivery addresses and set a default for
            checkout.
          </p>

          <div className="mt-5">
            <Link to="/addresses" className="block">
              <Button type="button" variant="outline" fullWidth>
                Manage addresses
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/profile" className="block sm:flex-1">
            <Button type="button" fullWidth>
              Edit profile
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            fullWidth
            className="sm:flex-1"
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
