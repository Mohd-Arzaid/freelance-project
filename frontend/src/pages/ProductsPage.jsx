import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import CatalogFilterChips from "@/components/products/CatalogFilterChips";
import CategoryFilters from "@/components/products/CategoryFilters";
import CutFilters from "@/components/products/CutFilters";
import FromMenuTabs from "@/components/products/FromMenuTabs";
import PriceRangeFilters from "@/components/products/PriceRangeFilters";
import ProductCard from "@/components/products/ProductCard";
import ProductSearchBar from "@/components/products/ProductSearchBar";
import ProductSortSelect from "@/components/products/ProductSortSelect";
import ServicesSection from "@/components/home/ServicesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FrontendLayout from "@/pages/FrontendLayout";
import { getActiveCategories } from "@/api-services/category.service";
import { getActiveProducts } from "@/api-services/product.service";
import {
  buildProductParams,
  parseCuttingOptionParam,
  parsePriceParam,
} from "@/lib/product-query-params";

const SEARCH_DEBOUNCE_MS = 400;
const PRICE_CEILING = 2000;

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

const sortProducts = (list, sort) => {
  if (!sort) return list;

  const next = [...list];

  if (sort === "low") {
    next.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  } else if (sort === "high") {
    next.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  }

  return next;
};

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ----- URL = source of truth for all product filters -----
  const selectedSlug = searchParams.get("category")?.trim() || "";
  const searchFromUrl = searchParams.get("search")?.trim() || "";

  // Safe parse: junk / negative URL values -> null (All prices)
  const minPriceFromUrl = parsePriceParam(searchParams.get("minPrice"));
  const maxPriceFromUrl = parsePriceParam(searchParams.get("maxPrice"));

  // Safe parse: unknown / empty cuttingOption -> null (All cuts)
  const cuttingOptionFromUrl = parseCuttingOptionParam(
    searchParams.get("cuttingOption"),
  );

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState("");

  // Local search input (debounced into URL) — typing feels instant
  const [searchInput, setSearchInput] = useState(searchFromUrl);

  // Snapshot of current filters for setSearchParams helpers
  const currentFilters = {
    category: selectedSlug,
    search: searchFromUrl,
    minPrice: minPriceFromUrl,
    maxPrice: maxPriceFromUrl,
    cuttingOption: cuttingOptionFromUrl,
  };

  const selectedCategory = categories.find(
    (category) => category.slug === selectedSlug,
  );

  const pageTitle = selectedCategory?.name || "All Products";

  const hasActiveNonSearchFilters =
    Boolean(selectedSlug) ||
    minPriceFromUrl !== null ||
    maxPriceFromUrl !== null ||
    Boolean(cuttingOptionFromUrl);

  // Active filter chips for Current Search strip
  const filterChips = useMemo(() => {
    const chips = [];

    if (selectedSlug) {
      chips.push({
        id: "category",
        label: selectedCategory?.name || selectedSlug,
      });
    }

    if (searchFromUrl) {
      chips.push({ id: "search", label: `"${searchFromUrl}"` });
    }

    if (minPriceFromUrl !== null || maxPriceFromUrl !== null) {
      const low = minPriceFromUrl ?? 0;
      const high = maxPriceFromUrl ?? PRICE_CEILING;
      chips.push({ id: "price", label: `₹${low} – ₹${high}` });
    }

    if (cuttingOptionFromUrl) {
      chips.push({ id: "cut", label: cuttingOptionFromUrl });
    }

    return chips;
  }, [
    selectedSlug,
    selectedCategory,
    searchFromUrl,
    minPriceFromUrl,
    maxPriceFromUrl,
    cuttingOptionFromUrl,
  ]);

  const displayedProducts = useMemo(
    () => sortProducts(products, sortBy),
    [products, sortBy],
  );

  // Edge case: URL has min > max (hand-edited / stale) -> clear price + toast once
  useEffect(() => {
    if (
      minPriceFromUrl !== null &&
      maxPriceFromUrl !== null &&
      minPriceFromUrl > maxPriceFromUrl
    ) {
      toast.error("minPrice cannot be greater than maxPrice");
      setSearchParams(
        buildProductParams({
          ...currentFilters,
          minPrice: null,
          maxPrice: null,
        }),
      );
    }
    // intentionally only when bounds are invalid
    // eslint-disable-next-line react-hooks/exhaustive-deps -- currentFilters object would retrigger every render
  }, [minPriceFromUrl, maxPriceFromUrl, setSearchParams]);

  // Keep local search box synced when URL search changes (clear / back / link)
  useEffect(() => {
    setSearchInput(searchFromUrl);
  }, [searchFromUrl]);

  // Debounce search typing -> URL (?search=), preserve category + price + cut
  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed === searchFromUrl) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setSearchParams(
        buildProductParams({
          ...currentFilters,
          search: trimmed,
        }),
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // currentFilters fields listed explicitly for stable deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    searchInput,
    searchFromUrl,
    selectedSlug,
    minPriceFromUrl,
    maxPriceFromUrl,
    cuttingOptionFromUrl,
    setSearchParams,
  ]);

  // Load categories once (sidebar + tabs)
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getActiveCategories();
        setCategories(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE CATEGORIES API ERROR............",
          error.response?.data || error.message,
        );
        toast.error(getApiErrorMessage(error, "Failed to load categories."));
      }
    };

    loadCategories();
  }, []);

  // Server fetch whenever any URL filter changes
  const fetchProducts = useCallback(
    async ({ category, search, minPrice, maxPrice, cuttingOption }) => {
      setIsLoading(true);

      try {
        const response = await getActiveProducts({
          category: category || undefined,
          search: search || undefined,
          minPrice: minPrice ?? undefined,
          maxPrice: maxPrice ?? undefined,
          cuttingOption: cuttingOption || undefined,
        });
        setProducts(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE PRODUCTS API ERROR............",
          error.response?.data || error.message,
        );

        // Unknown category -> drop category, keep search + price + cut
        if (error.response?.status === 404 && category) {
          toast.error(getApiErrorMessage(error, "Category not found."));
          setSearchParams(
            buildProductParams({
              category: "",
              search,
              minPrice,
              maxPrice,
              cuttingOption,
            }),
          );
          return;
        }

        // Invalid price range from API -> clear price, keep other filters
        if (error.response?.status === 400) {
          toast.error(
            getApiErrorMessage(error, "Invalid price range. Filters cleared."),
          );
          setSearchParams(
            buildProductParams({
              category,
              search,
              minPrice: null,
              maxPrice: null,
              cuttingOption,
            }),
          );
          return;
        }

        toast.error(getApiErrorMessage(error, "Failed to load products."));
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    },
    [setSearchParams],
  );

  useEffect(() => {
    // Skip fetch while we are about to rewrite an invalid min>max URL
    if (
      minPriceFromUrl !== null &&
      maxPriceFromUrl !== null &&
      minPriceFromUrl > maxPriceFromUrl
    ) {
      return;
    }

    fetchProducts({
      category: selectedSlug,
      search: searchFromUrl,
      minPrice: minPriceFromUrl,
      maxPrice: maxPriceFromUrl,
      cuttingOption: cuttingOptionFromUrl,
    });
  }, [
    selectedSlug,
    searchFromUrl,
    minPriceFromUrl,
    maxPriceFromUrl,
    cuttingOptionFromUrl,
    fetchProducts,
  ]);

  // Category — preserve search + price + cut
  const handleSelectCategory = (slug) => {
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        category: slug,
      }),
    );
  };

  // View All — clears category only (Elite showAllFromMenu)
  const handleViewAll = () => {
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        category: "",
      }),
    );
  };

  // Price range — preserve category + search + cut
  const handleSelectPrice = ({ minPrice, maxPrice }) => {
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        minPrice,
        maxPrice,
      }),
    );
  };

  // Cut chip — preserve category + search + price
  const handleSelectCuttingOption = (cuttingOption) => {
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        cuttingOption,
      }),
    );
  };

  // Clear search immediately (no debounce wait)
  const handleClearSearch = () => {
    setSearchInput("");
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        search: "",
      }),
    );
  };

  // Clear a single chip
  const handleClearChip = (chipId) => {
    if (chipId === "category") {
      handleSelectCategory("");
      return;
    }

    if (chipId === "search") {
      handleClearSearch();
      return;
    }

    if (chipId === "price") {
      handleSelectPrice({ minPrice: null, maxPrice: null });
      return;
    }

    if (chipId === "cut") {
      handleSelectCuttingOption(null);
    }
  };

  // Clear all filters (keep nothing — Elite reset)
  const handleClearFilters = () => {
    setSearchInput("");
    setSortBy("");
    setSearchParams(buildProductParams({}));
  };

  const emptyTitle = searchFromUrl
    ? "No products match your search"
    : hasActiveNonSearchFilters
      ? "No products match these filters"
      : "No products available right now";

  const emptySubtitle = searchFromUrl
    ? "Try a different keyword or clear search."
    : hasActiveNonSearchFilters
      ? "Try another category, price, or cut."
      : "Check back soon — fresh items are added regularly.";

  const productCount = displayedProducts.length;
  const countLabel =
    productCount === 1
      ? "1 product"
      : `${productCount} products`;

  return (
    <>
    <FrontendLayout>
      <section className="my-8 sm:my-10" id="from-our-menu" aria-labelledby="categoryPageTitle">
        {/* Heading + breadcrumb */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <h2
            id="categoryPageTitle"
            className="text-xl font-semibold text-foreground sm:text-2xl"
          >
            {pageTitle}
          </h2>

          <nav
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="transition hover:underline">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{pageTitle}</span>
          </nav>
        </div>

        {/* Category tabs + View All */}
        <FromMenuTabs
          categories={categories}
          selectedSlug={selectedSlug}
          onSelectCategory={handleSelectCategory}
          onViewAll={handleViewAll}
        />

        {/* Catalog layout */}
        <div className="flex w-full flex-col gap-5 md:flex-row md:items-start md:gap-5">
          <CategoryFilters
            categories={categories}
            selectedSlug={selectedSlug}
            onSelect={handleSelectCategory}
            filterCountLabel={!isLoading ? countLabel : ""}
            onClearFilters={handleClearFilters}
            chipsSlot={
              <CatalogFilterChips
                chips={filterChips}
                onClearChip={handleClearChip}
              />
            }
          >
            <PriceRangeFilters
              selectedMinPrice={minPriceFromUrl}
              selectedMaxPrice={maxPriceFromUrl}
              ceiling={PRICE_CEILING}
              onSelect={handleSelectPrice}
            />
            <CutFilters
              selectedCuttingOption={cuttingOptionFromUrl}
              onSelect={handleSelectCuttingOption}
            />
            <ProductSortSelect value={sortBy} onChange={setSortBy} />
          </CategoryFilters>

          <div className="w-full min-w-0 flex-1">
            {/* Search */}
            <div className="mb-5 flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <ProductSearchBar
                value={searchInput}
                onChange={setSearchInput}
                onClear={handleClearSearch}
                placeholder="Search chicken, mutton, fish..."
              />
            </div>

            {isLoading ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Loading products...
              </p>
            ) : displayedProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#efdee1] bg-white px-6 py-16 text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  {emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {emptySubtitle}
                </p>
              </div>
            ) : (
              <div
                className="grid w-full grid-cols-1 gap-4 min-[481px]:grid-cols-2 min-[481px]:gap-5 xl:grid-cols-3"
                id="fromMenuGrid"
                aria-live="polite"
              >
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </FrontendLayout>

    {/* Below catalog — same as Home */}
    <ServicesSection />
    <TestimonialsSection />
    </>
  );
}
