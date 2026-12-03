import { FiUser } from "react-icons/fi";

// Admin summary — name / email / role only (no phone, no addresses)
export default function AdminProfileSummary({ user }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
          <FiUser size={20} />
        </span>
        <h2 className="text-lg font-semibold text-foreground">
          Profile summary
        </h2>
      </div>

      <div className="space-y-4 text-sm">
        <div>
          <p className="mb-1 text-muted-foreground">Name</p>
          <p className="font-medium text-foreground">
            {user?.fullName || (
              <span className="text-muted-foreground">Add name</span>
            )}
          </p>
        </div>
        <div>
          <p className="mb-1 text-muted-foreground">Email</p>
          <p className="font-medium text-foreground">
            {user?.email || (
              <span className="text-muted-foreground">—</span>
            )}
          </p>
        </div>
        <div>
          <p className="mb-1 text-muted-foreground">Role</p>
          <p className="font-medium text-foreground">{user?.role || "—"}</p>
        </div>
      </div>
    </div>
  );
}
