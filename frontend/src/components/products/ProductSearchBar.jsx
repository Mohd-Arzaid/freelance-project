import { LuSearch, LuX } from "react-icons/lu";

// Product search row — Elite navbar search pill colors
export default function ProductSearchBar({
  value = "",
  onChange,
  onClear,
  placeholder = "Search by product name like chicken, mutton, fish...",
}) {
  return (
    <div className="relative flex h-11 w-full flex-1 items-center rounded-xl border border-[#e7e7e7] bg-white px-3.5 transition focus-within:border-[#d32323]">
      <LuSearch size={18} className="shrink-0 text-[#d32323]" />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-full w-full bg-transparent px-3 text-sm text-[#1a1a1a] outline-none placeholder:text-[#62585a]"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onClear?.()}
          aria-label="Clear search"
          className="rounded-md p-1 text-[#62585a] transition hover:text-[#d32323]"
        >
          <LuX size={15} />
        </button>
      ) : null}
    </div>
  );
}
