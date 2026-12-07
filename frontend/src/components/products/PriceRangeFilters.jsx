import { useEffect, useState } from "react";

const DEFAULT_CEILING = 2000;

/**
 * PriceRangeFilters
 * Elite dual range — writes minPrice / maxPrice via onSelect.
 * Local state for smooth drag; commits on change end / change.
 */
export default function PriceRangeFilters({
  selectedMinPrice = null,
  selectedMaxPrice = null,
  ceiling = DEFAULT_CEILING,
  onSelect,
}) {
  const safeCeiling = Math.max(1, Number(ceiling) || DEFAULT_CEILING);

  const [minValue, setMinValue] = useState(
    selectedMinPrice !== null ? selectedMinPrice : 0,
  );
  const [maxValue, setMaxValue] = useState(
    selectedMaxPrice !== null ? selectedMaxPrice : safeCeiling,
  );

  // Sync from URL when parent params change
  useEffect(() => {
    setMinValue(selectedMinPrice !== null ? selectedMinPrice : 0);
    setMaxValue(
      selectedMaxPrice !== null ? selectedMaxPrice : safeCeiling,
    );
  }, [selectedMinPrice, selectedMaxPrice, safeCeiling]);

  const commitRange = (nextMin, nextMax) => {
    if (typeof onSelect !== "function") return;

    const low = Math.min(nextMin, nextMax);
    const high = Math.max(nextMin, nextMax);

    // Default full range → clear URL params (All prices)
    const minPrice = low <= 0 ? null : low;
    const maxPrice = high >= safeCeiling ? null : high;

    onSelect({ minPrice, maxPrice });
  };

  const handleMinChange = (event) => {
    const next = Number(event.target.value);
    const clamped = Math.min(next, maxValue);
    setMinValue(clamped);
  };

  const handleMaxChange = (event) => {
    const next = Number(event.target.value);
    const clamped = Math.max(next, minValue);
    setMaxValue(clamped);
  };

  const handleMinCommit = () => {
    commitRange(minValue, maxValue);
  };

  const handleMaxCommit = () => {
    commitRange(minValue, maxValue);
  };

  return (
    <fieldset className="space-y-3 border-0 p-0">
      <legend className="mb-3 text-sm font-semibold text-foreground">
        Price Range
      </legend>

      <label className="block text-sm text-muted-foreground">
        <span className="mb-1 flex items-center justify-between gap-2">
          <span>Minimum</span>
          <output className="font-medium text-foreground">₹{minValue}</output>
        </span>
        <input
          type="range"
          name="minimum"
          min={0}
          max={safeCeiling}
          value={minValue}
          onChange={handleMinChange}
          onMouseUp={handleMinCommit}
          onTouchEnd={handleMinCommit}
          onKeyUp={handleMinCommit}
          className="w-full accent-[#d32323]"
        />
      </label>

      <label className="block text-sm text-muted-foreground">
        <span className="mb-1 flex items-center justify-between gap-2">
          <span>Maximum</span>
          <output className="font-medium text-foreground">₹{maxValue}</output>
        </span>
        <input
          type="range"
          name="maximum"
          min={0}
          max={safeCeiling}
          value={maxValue}
          onChange={handleMaxChange}
          onMouseUp={handleMaxCommit}
          onTouchEnd={handleMaxCommit}
          onKeyUp={handleMaxCommit}
          className="w-full accent-[#d32323]"
        />
      </label>
    </fieldset>
  );
}
