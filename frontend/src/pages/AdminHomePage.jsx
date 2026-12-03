import { Link } from "react-router-dom";
import { FiGrid } from "react-icons/fi";

import AdminProfileSummary from "@/components/admin/AdminProfileSummary";
import { useAuthStore } from "@/store/auth.store";

// Admin overview — profile + categories shortcut (logout sidebar mein)
export default function AdminHomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Welcome{user?.fullName ? `, ${user.fullName}` : ""}. Manage the store
          from here.
        </p>
      </div>

      <AdminProfileSummary user={user} />

      <Link
        to="/admin/categories"
        className="flex items-center gap-4 rounded-2xl border border-border bg-background p-6 transition hover:border-primary"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FiGrid size={24} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Categories</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage product categories for the store.
          </p>
        </div>
      </Link>
    </div>
  );
}
