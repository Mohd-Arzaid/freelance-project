import { FiLogOut } from "react-icons/fi";

// Sign out panel — outline destructive, does not compete with Save
export default function ProfileSignOut({ onSignOut, isLoggingOut }) {
  return (
    <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#281c20]">Sign out</h2>
          <p className="mt-1 text-sm text-[#594950]">
            End this session on this device. You can sign back in anytime with
            OTP.
          </p>
        </div>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={onSignOut}
          className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#eddee1] bg-white px-5 text-sm font-semibold text-[#d32323] transition hover:border-[#d32323] hover:bg-[#fff0f2] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiLogOut size={16} aria-hidden="true" />
          {isLoggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );
}
