import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import CategoryFilters from "@/components/products/CategoryFilters";
import ProductCard from "@/components/products/ProductCard";
import ProductSearchBar from "@/components/products/ProductSearchBar";
import { getActiveCategories } from "@/api-services/category.service";
import { getActiveProducts } from "@/api-services/product.service";

const SEARCH_DEBOUNCE_MS = 400;

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

// Build next URL params — keep category + search together
const buildProductParams = ({ category, search }) => {
  const next = {};

  if (category) {
    next.category = category;
  }

  if (search) {
    next.search = search;
  }

  return next;
};

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get("category")?.trim() || "";
  const searchFromUrl = searchParams.get("search")?.trim() || "";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchFromUrl);

  // Keep local input in sync when URL search changes (e.g. clear / back)
  useEffect(() => {
    setSearchInput(searchFromUrl);
  }, [searchFromUrl]);

  // Debounce: write search text into the URL
  useEffect(() => {
    const trimmed = searchInput.trim();

    if (trimmed === searchFromUrl) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setSearchParams(
        buildProductParams({
          category: selectedSlug,
          search: trimmed,
        })
      );
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [searchInput, searchFromUrl, selectedSlug, setSearchParams]);

  // Load active categories once for the sidebar
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getActiveCategories();
        setCategories(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE CATEGORIES API ERROR............",
          error.response?.data || error.message
        );
        toast.error(getApiErrorMessage(error, "Failed to load categories."));
      }
    };

    loadCategories();
  }, []);

  // Fetch whenever category or search in the URL changes
  const fetchProducts = useCallback(
    async (categorySlug, searchQuery) => {
      setIsLoading(true);

      try {
        const response = await getActiveProducts({
          category: categorySlug || undefined,
          search: searchQuery || undefined,
        });
        setProducts(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE PRODUCTS API ERROR............",
          error.response?.data || error.message
        );

        // Bad / unknown category -> drop category, keep search if any
        if (error.response?.status === 404 && categorySlug) {
          toast.error(getApiErrorMessage(error, "Category not found."));
          setSearchParams(
            buildProductParams({
              category: "",
              search: searchQuery,
            })
          );
          return;
        }

        toast.error(getApiErrorMessage(error, "Failed to load products."));
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    },
    [setSearchParams]
  );

  useEffect(() => {
    fetchProducts(selectedSlug, searchFromUrl);
  }, [selectedSlug, searchFromUrl, fetchProducts]);

  const handleSelectCategory = (slug) => {
    setSearchParams(
      buildProductParams({
        category: slug,
        search: searchFromUrl,
      })
    );
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchParams(
      buildProductParams({
        category: selectedSlug,
        search: "",
      })
    );
  };

  const emptyTitle = searchFromUrl
    ? "No products match your search"
    : selectedSlug
    ? "No products in this category"
    : "No products available right now";

  const emptySubtitle = searchFromUrl
    ? "Try a different keyword or clear search."
    : selectedSlug
    ? "Try another category or view all products."
    : "Check back soon — fresh items are added regularly.";

  const productCount = products.length;
  const countLabel =
    productCount === 1
      ? "Showing 1 product"
      : `Showing ${productCount} products`;

  return (
    <div className="my-10 flex flex-col gap-5 sm:flex-row">
      <CategoryFilters
        categories={categories}
        selectedSlug={selectedSlug}
        onSelect={handleSelectCategory}
      />

      <div className="flex-1">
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
  );
}
