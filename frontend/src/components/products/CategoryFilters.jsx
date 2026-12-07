import { useState } from "react";
import { RiArrowRightDoubleFill } from "react-icons/ri";

import { cn } from "@/lib/utils";

/**
 * CategoryFilters
 * Elite catalog sidebar panel — Current Search chips + Refine by Category + children.
 */
export default function CategoryFilters({
  categories = [],
  selectedSlug = "",
  onSelect,
  filterCountLabel = "",
  onClearFilters,
  chipsSlot = null,
  children,
}) {
  const [showFilter, setShowFilter] = useState(false);

  const handleChange = (slug) => {
    if (typeof onSelect === "function") {
      onSelect(slug);
    }
  };

  return (
    <aside className="w-full sm:sticky sm:top-24 sm:h-fit sm:min-w-[205px] sm:max-w-[245px] sm:shrink-0">
      {/* Mobile FILTERS toggle */}
      <button
        type="button"
        onClick={() => setShowFilter((prev) => !prev)}
        className="mb-4 flex items-center gap-2 text-xl font-semibold text-foreground sm:hidden"
      >
        FILTERS
        <RiArrowRightDoubleFill
          className={cn(
            "transition-transform duration-300",
            showFilter && "rotate-90",
          )}
        />
      </button>

      <div
        className={cn(
          "rounded-2xl border border-[#efdee1] bg-white p-5",
          showFilter ? "block" : "hidden sm:block",
        )}
      >
        {/* Current Search chips */}
        {chipsSlot}

        {/* Refine by Category */}
        <fieldset className="mb-5 border-0 p-0">
          <legend className="mb-3 text-sm font-semibold text-foreground">
            Refine by Category
          </legend>

          <div className="space-y-2.5 text-sm text-[#444]">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="radio"
                name="category"
                checked={selectedSlug === ""}
                onChange={() => handleChange("")}
                className="accent-[#d32323]"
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
                  className="accent-[#d32323]"
                />
                <span>{category.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Extra filter blocks (price, cut, sort) */}
        <div className="space-y-5">{children}</div>

        {/* Clear + count */}
        <div className="mt-5 space-y-3 border-t border-[#efdee1] pt-4">
          <button
            type="button"
            onClick={() => {
              if (typeof onClearFilters === "function") {
                onClearFilters();
              }
            }}
            className="w-full rounded-lg border border-[#e7e7e7] bg-white px-3 py-2 text-sm font-medium text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
          >
            Clear filters
          </button>

          {filterCountLabel ? (
            <p className="text-sm text-muted-foreground" role="status">
              {filterCountLabel}
            </p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
