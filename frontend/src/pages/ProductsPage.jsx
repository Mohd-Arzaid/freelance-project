import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";

import CategoryFilters from "@/components/products/CategoryFilters";
import ProductCard from "@/components/products/ProductCard";
import { getActiveCategories } from "@/api-services/category.service";
import { getActiveProducts } from "@/api-services/product.service";

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlug = searchParams.get("category")?.trim() || "";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load active categories once for the sidebar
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

  // Fetch products whenever the URL category changes
  const fetchProducts = useCallback(
    async (categorySlug) => {
      setIsLoading(true);

      try {
        const response = await getActiveProducts(categorySlug || undefined);
        setProducts(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE PRODUCTS API ERROR............",
          error.response?.data || error.message,
        );

        // Bad / unknown category -> go back to All
        if (error.response?.status === 404 && categorySlug) {
          toast.error(getApiErrorMessage(error, "Category not found."));
          setSearchParams({});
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
    fetchProducts(selectedSlug);
  }, [selectedSlug, fetchProducts]);

  const handleSelectCategory = (slug) => {
    if (!slug) {
      setSearchParams({});
      return;
    }

    setSearchParams({ category: slug });
  };

  const emptyTitle = selectedSlug
    ? "No products in this category"
    : "No products available right now";

  const emptySubtitle = selectedSlug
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
            <p className="mt-2 text-sm text-muted-foreground">{emptySubtitle}</p>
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
