import { cn } from "@/lib/utils";
import { CUTTING_OPTIONS } from "@/lib/product-query-params";

/**
 * CutFilters
 * Sidebar CUT box — preset chips (single select).
 * Parent URL/API handle karta hai; yahan sirf UI + onSelect(value).
 */
export default function CutFilters({
  selectedCuttingOption = null,
  onSelect,
}) {
  const handleSelect = (value) => {
    if (typeof onSelect === "function") {
      onSelect(value);
    }
  };

  return (
    <fieldset className="border-0 p-0">
      <legend className="mb-3 text-sm font-semibold text-foreground">Cut</legend>

      <div className="flex flex-wrap gap-1.5">
        {CUTTING_OPTIONS.map((option) => {
          const selected = option.value === selectedCuttingOption;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelect(option.value)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition active:scale-95",
                selected
                  ? "border-[#d32323] bg-[#d32323] text-white"
                  : "border-[#e7e7e7] bg-white text-[#555] hover:border-[#d32323] hover:text-[#d32323]",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
