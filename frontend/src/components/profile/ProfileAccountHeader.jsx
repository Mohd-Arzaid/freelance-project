import { FiCheck } from "react-icons/fi";

const getInitials = (fullName) => {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "E";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

// Account summary strip — initials, name, contact, verified chip
export default function ProfileAccountHeader({ user }) {
  const displayName = user?.fullName?.trim() || "Elite customer";
  const contactLine =
    user?.phoneNumber?.trim() || user?.email?.trim() || "Add contact details below";
  const initials = getInitials(user?.fullName);

  return (
    <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <span
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#fff0f2] text-lg font-bold tracking-wide text-[#d32323]"
          aria-hidden="true"
        >
          {initials}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold text-[#281c20] sm:text-xl">
              {displayName}
            </h2>
            {user?.isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0f2] px-2.5 py-1 text-xs font-semibold text-[#d32323]">
                <FiCheck size={12} aria-hidden="true" />
                Verified
              </span>
            ) : null}
          </div>
          <p className="mt-1 truncate text-sm text-[#594950]">{contactLine}</p>
        </div>
      </div>
    </div>
  );
}
