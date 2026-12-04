// Shared helpers for /products URL query + filter presets.
// Page owns routing; this file only builds/parses plain objects (easy to test).

// Preset chips -> each maps to API ?minPrice= / ?maxPrice=
// null means "no bound" (param omitted from URL)
export const PRICE_RANGES = [
  { id: "all", label: "All prices", minPrice: null, maxPrice: null },
  { id: "under-200", label: "Under ₹200", minPrice: null, maxPrice: 200 },
  { id: "200-500", label: "₹200 – ₹500", minPrice: 200, maxPrice: 500 },
  { id: "500-1000", label: "₹500 – ₹1000", minPrice: 500, maxPrice: 1000 },
  { id: "1000-plus", label: "₹1000+", minPrice: 1000, maxPrice: null },
];

// Preset chips -> each maps to API ?cuttingOption=
// value must match Product.cuttingOptions labels exactly (backend is case-sensitive)
// null means "no cut filter" (param omitted from URL)
export const CUTTING_OPTIONS = [
  { id: "all", label: "All cuts", value: null },
  { id: "curry-cut", label: "Curry Cut", value: "Curry Cut" },
  { id: "biryani-cut", label: "Biryani Cut", value: "Biryani Cut" },
  { id: "whole", label: "Whole", value: "Whole" },
  { id: "boneless", label: "Boneless", value: "Boneless" },
  { id: "boneless-cubes", label: "Boneless Cubes", value: "Boneless Cubes" },
  { id: "steaks", label: "Steaks", value: "Steaks" },
  { id: "fry-cut", label: "Fry Cut", value: "Fry Cut" },
];

/**
 * parsePriceParam
 * URL se aayi string ko safe number banata hai.
 * empty / NaN / negative / Infinity -> null (filter ignore)
 */
export const parsePriceParam = (value) => {
  if (value == null) {
    return null;
  }

  const trimmed = String(value).trim();

  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);

  // Number.isFinite -> NaN aur Infinity dono hataata hai
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return parsed;
};

/**
 * parseCuttingOptionParam
 * URL se aayi cuttingOption string ko validate karta hai.
 * empty / unknown preset -> null (All cuts)
 */
export const parseCuttingOptionParam = (value) => {
  if (value == null) {
    return null;
  }

  const trimmed = String(value).trim();

  if (!trimmed) {
    return null;
  }

  const matched = CUTTING_OPTIONS.find(
    (option) => option.value !== null && option.value === trimmed,
  );

  return matched ? matched.value : null;
};

/**
 * buildProductParams
 * Sirf non-empty filters URL object mein daalta hai.
 * category / search / minPrice / maxPrice / cuttingOption ek saath preserve hote hain.
 */
export const buildProductParams = ({
  category = "",
  search = "",
  minPrice = null,
  maxPrice = null,
  cuttingOption = null,
} = {}) => {
  const next = {};

  if (category) {
    next.category = category;
  }

  if (search) {
    next.search = search;
  }

  // Number 0 bhi valid min ho sakta hai — null check enough
  if (minPrice !== null && minPrice !== undefined && minPrice !== "") {
    next.minPrice = String(minPrice);
  }

  if (maxPrice !== null && maxPrice !== undefined && maxPrice !== "") {
    next.maxPrice = String(maxPrice);
  }

  if (cuttingOption) {
    next.cuttingOption = cuttingOption;
  }

  return next;
};

/**
 * getSelectedPriceRangeId
 * Current URL bounds kis preset chip se match karte hain.
 * Exact match nahi mila toh "all" (koi custom/unknown combo)
 */
export const getSelectedPriceRangeId = (minPrice, maxPrice) => {
  const matched = PRICE_RANGES.find(
    (range) => range.minPrice === minPrice && range.maxPrice === maxPrice,
  );

  return matched ? matched.id : "all";
};
