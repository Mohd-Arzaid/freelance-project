import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

export default function AuthBootstrap({ children }) {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    const controller = new AbortController();

    initializeAuth({ signal: controller.signal });

    return () => {
      controller.abort();
    };
  }, [initializeAuth]);

  return children;
}
