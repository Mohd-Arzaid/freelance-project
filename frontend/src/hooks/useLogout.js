import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { logout } from "@/api-services/auth.service";
import { useAuthStore } from "@/store/auth.store";

// Shared logout — customer → /login, admin → /admin/login
export default function useLogout({ redirectTo = "/login" } = {}) {
  const navigate = useNavigate();
  const clearUser = useAuthStore((state) => state.clearUser);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const response = await logout();

      clearUser();
      toast.success(response?.message || "Logged out successfully");
      navigate(redirectTo, { replace: true });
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

  return { handleLogout, isLoggingOut };
}
