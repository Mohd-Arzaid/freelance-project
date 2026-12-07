import { FiMapPin } from "react-icons/fi";

// Empty addresses — Orders-style centered panel
export default function AddressesEmpty({ onAdd }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-3xl border border-[#eddee1] bg-white px-6 py-16 text-center shadow-[0_8px_24px_rgba(40,28,32,0.05)]">
      <div className="grid size-20 place-items-center rounded-full bg-[#fff0f2] text-[#d32323]">
        <FiMapPin size={36} aria-hidden="true" />
      </div>
      <h2 className="mt-6 text-xl font-extrabold text-[#281c20]">
        No delivery addresses yet
      </h2>
      <p className="mt-2 max-w-sm text-sm text-[#594950]">
        Add Home, Work, or Other so checkout can deliver your cuts faster.
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="mt-8 inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-[#d32323] px-7 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c]"
      >
        Add address
      </button>
    </div>
  );
}
