import Button from "@/components/ui/button";
import AdminProfileSummary from "@/components/admin/AdminProfileSummary";
import useLogout from "@/hooks/useLogout";
import { useAuthStore } from "@/store/auth.store";

// Thin admin landing — profile summary + logout; categories CRUD baad mein
export default function AdminHomePage() {
  const user = useAuthStore((state) => state.user);
  const { handleLogout, isLoggingOut } = useLogout({
    redirectTo: "/admin/login",
  });

  return (
    <section className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Admin panel
          </h1>
          <p className="mt-2 text-muted-foreground">
            Welcome{user?.fullName ? `, ${user.fullName}` : ""}. Manage the
            store from here.
          </p>
        </div>

        <AdminProfileSummary user={user} />

        <Button
          type="button"
          variant="outline"
          fullWidth
          disabled={isLoggingOut}
          onClick={handleLogout}
        >
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </section>
  );
}
