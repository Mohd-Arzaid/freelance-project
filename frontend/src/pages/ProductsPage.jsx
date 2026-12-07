import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import CategoryFilters from "@/components/products/CategoryFilters";
import CutFilters from "@/components/products/CutFilters";
import PriceFilters from "@/components/products/PriceFilters";
import ProductCard from "@/components/products/ProductCard";
import ProductSearchBar from "@/components/products/ProductSearchBar";
import FrontendLayout from "@/pages/FrontendLayout";
import { getActiveCategories } from "@/api-services/category.service";
import { getActiveProducts } from "@/api-services/product.service";
import {
  buildProductParams,
  parseCuttingOptionParam,
  parsePriceParam,
} from "@/lib/product-query-params";

const SEARCH_DEBOUNCE_MS = 400;

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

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

  const hasActiveNonSearchFilters =
    Boolean(selectedSlug) ||
    minPriceFromUrl !== null ||
    maxPriceFromUrl !== null ||
    Boolean(cuttingOptionFromUrl);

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

  // Load categories once (sidebar)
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

  // Category radio — preserve search + price + cut
  const handleSelectCategory = (slug) => {
    setSearchParams(
      buildProductParams({
        ...currentFilters,
        category: slug,
      }),
    );
  };

  // Price chip — preserve category + search + cut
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

  const productCount = products.length;
  const countLabel =
    productCount === 1
      ? "Showing 1 product"
      : `Showing ${productCount} products`;

  return (
    <FrontendLayout>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="my-10 flex flex-col items-start gap-5 sm:flex-row">
          <CategoryFilters
            categories={categories}
            selectedSlug={selectedSlug}
            onSelect={handleSelectCategory}
          >
            <PriceFilters
              selectedMinPrice={minPriceFromUrl}
              selectedMaxPrice={maxPriceFromUrl}
              onSelect={handleSelectPrice}
            />
            <CutFilters
              selectedCuttingOption={cuttingOptionFromUrl}
              onSelect={handleSelectCuttingOption}
            />
          </CategoryFilters>

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-primary sm:text-2xl">
                Products
              </h2>
            </div>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ProductSearchBar
                value={searchInput}
                onChange={setSearchInput}
                onClear={handleClearSearch}
                placeholder="Search by product name like chicken, mutton, fish..."
              />
            </div>

            {!isLoading ? (
              <p className="mb-6 text-sm text-muted-foreground">{countLabel}</p>
            ) : null}

            {isLoading ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Loading products...
              </p>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
                <h3 className="text-lg font-semibold text-foreground">
                  {emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {emptySubtitle}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </FrontendLayout>
  );
}
