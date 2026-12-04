import { cn } from "@/lib/utils";
import { PRICE_RANGES } from "@/lib/product-query-params";

/**
 * PriceFilters
 * Sidebar PRICE box — preset chips (single select).
 * Parent URL/API handle karta hai; yahan sirf UI + onSelect(range).
 */
export default function PriceFilters({
  selectedMinPrice = null,
  selectedMaxPrice = null,
  onSelect,
}) {
  const handleSelect = (range) => {
    if (typeof onSelect === "function") {
      onSelect({
        minPrice: range.minPrice,
        maxPrice: range.maxPrice,
      });
    }
  };

  // Exact bounds match -> chip selected
  const isSelected = (range) =>
    range.minPrice === selectedMinPrice &&
    range.maxPrice === selectedMaxPrice;

  return (
    <div className="rounded-xl border border-border p-5">
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
        PRICE
      </h3>

      <div className="flex flex-wrap gap-1.5">
        {PRICE_RANGES.map((range) => {
          const selected = isSelected(range);

          return (
            <button
              key={range.id}
              type="button"
              onClick={() => handleSelect(range)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-medium transition active:scale-95",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground",
              )}
            >
              {range.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
