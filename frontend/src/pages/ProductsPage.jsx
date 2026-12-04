import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import ProductCard from "@/components/products/ProductCard";
import SectionHeader from "@/components/ui/section-header";
import { getActiveProducts } from "@/api-services/product.service";

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getActiveProducts();
      setProducts(response?.data || []);
    } catch (error) {
      console.error(
        "GET ACTIVE PRODUCTS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to load products."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <section className="my-10 w-full">
      <SectionHeader
        title="Products"
        subTitle="Fresh cuts and packs ready for Hyderabad delivery."
      />

      {isLoading ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
          <h3 className="text-lg font-semibold text-foreground">
            No products available right now
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Check back soon — fresh items are added regularly.
          </p>
        </div>
      ) : (
        <div className="my-10 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
