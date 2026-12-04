import { useState } from "react";
import { RiArrowRightDoubleFill } from "react-icons/ri";

import { cn } from "@/lib/utils";

// FILTERS aside — CATEGORIES box + optional children (e.g. PriceFilters)
export default function CategoryFilters({
  categories = [],
  selectedSlug = "",
  onSelect,
  children,
}) {
  const [showFilter, setShowFilter] = useState(false);

  const handleChange = (slug) => {
    if (typeof onSelect === "function") {
      onSelect(slug);
    }
  };

  return (
    <aside className="w-full sm:sticky sm:top-24 sm:h-fit sm:min-w-60 sm:max-w-60 sm:shrink-0">
      <button
        type="button"
        onClick={() => setShowFilter((prev) => !prev)}
        className="mb-4 flex items-center gap-2 text-xl font-semibold text-foreground sm:cursor-default"
      >
        FILTERS
        <RiArrowRightDoubleFill
          className={cn(
            "transition-transform duration-300 sm:hidden",
            showFilter && "rotate-90",
          )}
        />
      </button>

      <div className={cn("space-y-6 sm:block", showFilter ? "block" : "hidden")}>
        <div className="rounded-xl border border-border p-5">
          <h3 className="mb-4 text-sm font-semibold tracking-wide text-foreground">
            CATEGORIES
          </h3>

          <div className="space-y-3 text-sm text-muted-foreground">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="category"
                checked={selectedSlug === ""}
                onChange={() => handleChange("")}
              />
              <span>All</span>
            </label>

            {categories.map((category) => (
              <label
                key={category.id}
                className="flex cursor-pointer items-center gap-3"
              >
                <input
                  type="radio"
                  name="category"
                  checked={selectedSlug === category.slug}
                  onChange={() => handleChange(category.slug)}
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Extra filter blocks (price, etc.) share the same mobile collapse */}
        {children}
      </div>
    </aside>
  );
}
