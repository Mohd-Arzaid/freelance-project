import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

// Catch-all — role ke hisaab se sahi home pe bhejo
export default function RootRedirect() {
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading);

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

  return <Navigate to="/" replace />;
}
