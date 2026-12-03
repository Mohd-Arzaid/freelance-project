import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

export default function ProtectedRoute({ children }) {
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading);

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-neutral-50 px-4">
        <p className="text-sm text-neutral-500">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
