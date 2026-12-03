import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/button";
import { useAuthStore } from "@/store/auth.store";

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearUser = useAuthStore((state) => state.clearUser);

  const handleLogout = () => {
    clearUser();
    navigate("/login", { replace: true });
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
            {user?.fullName || "Not set"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Email:</span>{" "}
            {user?.email || "—"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Phone:</span>{" "}
            {user?.phoneNumber || "—"}
          </p>
          <p>
            <span className="font-medium text-neutral-900">Role:</span>{" "}
            {user?.role || "—"}
          </p>
        </div>

        <Button type="button" variant="outline" fullWidth onClick={handleLogout}>
          Clear session
        </Button>
      </div>
    </section>
  );
}
