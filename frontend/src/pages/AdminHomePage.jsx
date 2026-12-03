import { useAuthStore } from "@/store/auth.store";

// Thin admin landing — categories CRUD baad mein
export default function AdminHomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <section className="flex min-h-[70vh] w-full items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Admin panel
          </h1>
          <p className="mt-2 text-muted-foreground">
            Welcome{user?.fullName ? `, ${user.fullName}` : ""}. Category
            management UI next step mein aayegi.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <p className="text-sm text-muted-foreground">
            You are signed in as{" "}
            <span className="font-medium text-foreground">
              {user?.email || "admin"}
            </span>{" "}
            ({user?.role}).
          </p>
        </div>
      </div>
    </section>
  );
}
