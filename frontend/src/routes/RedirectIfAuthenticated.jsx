import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

// StudyNotion OpenRoute / job-portal RedirectIfAuthenticated —
// logged-in users should not stay on login / verify-otp
export default function RedirectIfAuthenticated({ children }) {
  const user = useAuthStore((state) => state.user);
  const isAuthLoading = useAuthStore((state) => state.isAuthLoading);

  if (isAuthLoading) {
    return (
      <div className="flex min-h-[70vh] w-full items-center justify-center bg-background px-4">
        <p className="text-sm text-muted-foreground">Checking session...</p>
      </div>
    );
  }

  if (user) {
    // Admin → panel; customer/rider → account home
    const destination = user.role === "admin" ? "/admin" : "/";
    return <Navigate to={destination} replace />;
  }

  return children;
}
