import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

// Fashion / StudyNotion style — only admin role can open admin pages
export default function AdminRoute({ children }) {
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading);

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center bg-background px-4">
        <p className="text-sm text-muted-foreground">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // Customer / rider — / pe mat bhejo (ProtectedRoute se ping-pong)
  if (user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
