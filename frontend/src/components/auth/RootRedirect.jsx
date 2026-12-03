import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

// Catch-all — role ke hisaab se sahi home pe bhejo (blind / mat)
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

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Navigate to="/login" replace />;
}
