import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import ProductsEmpty from "@/components/admin/products/ProductsEmpty";
import ProductsTable from "@/components/admin/products/ProductsTable";
import { getAllProducts } from "@/api-services/product.service";

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getAllProducts();
      setProducts(response?.data || []);
    } catch (error) {
      console.error(
        "GET ALL PRODUCTS API ERROR............",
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
    <section className="w-full min-w-0">
      <div>
        <h2 className="text-3xl font-semibold text-foreground">Products</h2>
        <p className="mt-2 text-muted-foreground">
          View and manage products for the customer store.
        </p>
      </div>

      {isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <ProductsEmpty />
      ) : (
        <ProductsTable products={products} />
      )}
    </section>
  );
}
