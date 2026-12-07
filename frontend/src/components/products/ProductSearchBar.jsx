import { LuSearch, LuX } from "react-icons/lu";

// Product search row — icon, input, clear
export default function ProductSearchBar({
  value = "",
  onChange,
  onClear,
  placeholder = "Search by product name like chicken, mutton, fish...",
}) {
  return (
    <div className="relative flex w-full flex-1 items-center rounded-xl border border-border bg-card px-3.5 transition focus-within:border-primary">
      <LuSearch size={18} className="shrink-0 text-muted-foreground" />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-11 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onClear?.()}
          aria-label="Clear search"
          className="rounded-md p-1 text-muted-foreground transition hover:text-foreground"
        >
          <LuX size={15} />
        </button>
      ) : null}
    </div>
  );
}
