import { useEffect } from "react";
import { getMyProfile } from "@/api-services/profile.service";
import { useAuthStore } from "@/store/auth.store";

export default function AuthBootstrap({ children }) {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const setAuthLoading = useAuthStore((state) => state.setAuthLoading);

  useEffect(() => {
    const hydrateSession = async () => {
      try {
        const response = await getMyProfile();

        if (response?.data) {
          setUser(response.data);
        } else {
          clearUser();
        }
      } catch (error) {
        console.error(
          "GET MY PROFILE API ERROR............",
          error.response?.data || error.message,
        );
        clearUser();
      } finally {
        setAuthLoading(false);
      }
    };

    hydrateSession();
  }, [setUser, clearUser, setAuthLoading]);

  return children;
}
