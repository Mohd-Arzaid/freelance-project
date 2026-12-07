import { FiMapPin } from "react-icons/fi";

import { cn } from "@/lib/utils";

// Single saved address card — Elite shop chrome
export default function AddressCard({
  address,
  pendingId,
  onEdit,
  onSetDefault,
  onDelete,
}) {
  const isPending = pendingId === address.id;

  return (
    <article className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.04)] sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff0f2] text-[#d32323]">
          <FiMapPin size={20} aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-[#281c20]">
              {address.label}
            </h2>
            {address.isDefault ? (
              <span className="rounded-full bg-[#fff0f2] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#d32323] uppercase">
                Default
              </span>
            ) : null}
          </div>

          <div className="space-y-1 text-sm text-[#281c20]">
            <p className="font-medium">{address.fullName}</p>
            <p className="text-[#594950]">{address.phoneNumber}</p>
            <p>{address.street}</p>
            {address.landmark ? (
              <p className="text-[#594950]">{address.landmark}</p>
            ) : null}
            <p>
              {address.city}, {address.state} {address.pincode}
            </p>
            <p className="text-[#594950]">{address.country}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => onEdit?.(address)}
          disabled={isPending}
          className={cn(
            "inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#eddee1] bg-white px-4 text-sm font-semibold text-[#281c20] transition hover:border-[#d32323] hover:text-[#d32323]",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          Edit
        </button>

        {!address.isDefault ? (
          <button
            type="button"
            onClick={() => onSetDefault?.(address.id)}
            disabled={isPending}
            className={cn(
              "inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#eddee1] bg-white px-4 text-sm font-semibold text-[#281c20] transition hover:border-[#d32323] hover:text-[#d32323]",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {isPending ? "Updating..." : "Set as default"}
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onDelete?.(address.id)}
          disabled={isPending}
          className={cn(
            "inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#eddee1] bg-[#fff0f2] px-4 text-sm font-semibold text-[#d32323] transition hover:border-[#d32323]",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
