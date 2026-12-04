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
    <div className="rounded-xl border border-border p-5">
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
        CUT
      </h3>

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
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
