import { LuSearch, LuX } from "react-icons/lu";

// Product search row — Elite navbar search pill colors (mobile-safe)
export default function ProductSearchBar({
  value = "",
  onChange,
  onClear,
  placeholder = "Search products...",
}) {
  return (
    <div className="relative flex h-11 w-full min-w-0 items-center rounded-xl border border-[#e7e7e7] bg-white px-2.5 transition focus-within:border-[#d32323] sm:px-3.5">
      <LuSearch size={18} className="shrink-0 text-[#d32323]" aria-hidden="true" />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        enterKeyHint="search"
        className="h-full min-w-0 flex-1 bg-transparent px-2 text-base text-[#1a1a1a] outline-none placeholder:truncate placeholder:text-[#62585a] sm:px-3 sm:text-sm"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onClear?.()}
          aria-label="Clear search"
          className="shrink-0 rounded-md p-1.5 text-[#62585a] transition hover:text-[#d32323]"
        >
          <LuX size={15} />
        </button>
      ) : null}
    </div>
  );
}
