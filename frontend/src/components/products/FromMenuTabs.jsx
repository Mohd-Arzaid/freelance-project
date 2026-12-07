import { Link } from "react-router-dom";
import {
  FaBone,
  FaBoxOpen,
  FaDrumstickBite,
  FaEgg,
  FaFeather,
  FaFireBurner,
  FaFish,
  FaKiwiBird,
  FaPepperHot,
  FaShrimp,
  FaSnowflake,
  FaSpider,
  FaUtensils,
} from "react-icons/fa6";

import { cn } from "@/lib/utils";

// Slug → icon for Elite-style category tabs
const CATEGORY_ICONS = {
  all: FaUtensils,
  seafood: FaFish,
  fish: FaFish,
  freshwater: FaFish,
  prawns: FaShrimp,
  crabs: FaSpider,
  chicken: FaKiwiBird,
  mutton: FaBone,
  pickles: FaPepperHot,
  starters: FaFireBurner,
  eggs: FaEgg,
  combos: FaBoxOpen,
  exotic: FaFeather,
  boneless: FaDrumstickBite,
  coldcuts: FaSnowflake,
};

function getCategoryIcon(slug) {
  return CATEGORY_ICONS[slug] || FaUtensils;
}

/**
 * FromMenuTabs
 * Horizontal category tablist + View All (clears category only).
 */
export default function FromMenuTabs({
  categories = [],
  selectedSlug = "",
  onSelectCategory,
  onViewAll,
}) {
  const handleTabClick = (event, slug) => {
    event.preventDefault();
    if (typeof onSelectCategory === "function") {
      onSelectCategory(slug);
    }
  };

  const handleViewAll = () => {
    if (typeof onViewAll === "function") {
      onViewAll();
    }
  };

  const tabs = [
    { slug: "", name: "All", iconSlug: "all" },
    ...categories.map((category) => ({
      slug: category.slug,
      name: category.name,
      iconSlug: category.slug,
    })),
  ];

  return (
    <div
      className="mb-6 grid grid-cols-1 items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-4"
      aria-label="Menu categories"
    >
      {/* Category tabs */}
      <div
        className="flex flex-wrap gap-1.5 sm:gap-2"
        role="tablist"
        aria-label="Filter menu items"
      >
        {tabs.map((tab) => {
          const isActive = tab.slug === selectedSlug;
          const Icon = getCategoryIcon(tab.iconSlug);
          const href = tab.slug
            ? `/products?category=${encodeURIComponent(tab.slug)}`
            : "/products";

          return (
            <Link
              key={tab.slug || "all"}
              to={href}
              role="tab"
              aria-selected={isActive}
              onClick={(event) => handleTabClick(event, tab.slug)}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium uppercase tracking-wide transition",
                isActive
                  ? "border-[#ffedf0] bg-[#ffedf0] text-[#d32323]"
                  : "border-border bg-white text-[#444] hover:border-[#ffedf0] hover:bg-[#fff0f2] hover:text-[#d32323]",
              )}
            >
              <Icon size={14} aria-hidden="true" />
              {tab.name}
            </Link>
          );
        })}
      </div>

      {/* View All — clears category only */}
      <button
        type="button"
        onClick={handleViewAll}
        className="shrink-0 rounded-lg border border-[#d32323] bg-white px-4 py-2 text-sm font-medium text-[#d32323] transition hover:bg-[#d32323] hover:text-white"
      >
        View All
      </button>
    </div>
  );
}
