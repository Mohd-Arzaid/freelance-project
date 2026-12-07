import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import OrderGuideSection from "@/components/home/OrderGuideSection";
import ProductBuyPanel from "@/components/product-detail/ProductBuyPanel";
import ProductGallery from "@/components/product-detail/ProductGallery";
import ProductInfoTabs from "@/components/product-detail/ProductInfoTabs";
import RelatedProducts from "@/components/product-detail/RelatedProducts";
import { getCategorySlug } from "@/components/product-detail/product-detail-content";
import FrontendLayout from "@/pages/FrontendLayout";
import { getProductBySlug } from "@/api-services/product.service";

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

function ProductDetailContent({ product }) {
  const categorySlug = getCategorySlug(product);
  const categoryName =
    product.category && typeof product.category === "object"
      ? product.category.name
      : null;

  const midLabel = categoryName || "Products";
  const midHref = categorySlug
    ? `/products?category=${encodeURIComponent(categorySlug)}`
    : "/products";

  return (
    <section className="py-8 sm:py-10" aria-labelledby="productName">
      {/* Shop-style red crumb pill */}
      <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
          {product.name}
        </h2>

        <nav
          className="inline-flex w-fit max-w-full flex-wrap items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
          aria-label="Breadcrumb"
        >
          <Link to="/" className="transition hover:underline">
            Home
          </Link>
          <span aria-hidden="true">›</span>
          <Link to={midHref} className="transition hover:underline">
            {midLabel}
          </Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page" className="line-clamp-1">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Buy shell — gallery + details */}
      <div className="mt-2 rounded-3xl border border-[#eddee1] bg-white p-4 shadow-[0_12px_32px_rgba(40,28,32,0.06)] sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          <ProductGallery product={product} />
          <ProductBuyPanel product={product} />
        </div>
      </div>

      {/* Info tabs */}
      <ProductInfoTabs product={product} />
    </section>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchProduct = useCallback(async () => {
    if (!slug?.trim()) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setNotFound(false);
    setProduct(null);

    try {
      const response = await getProductBySlug(slug);
      setProduct(response?.data || null);
    } catch (error) {
      console.error(
        "GET PRODUCT BY SLUG API ERROR............",
        error.response?.data || error.message,
      );

      if (error.response?.status === 404) {
        setNotFound(true);
      } else {
        toast.error(getApiErrorMessage(error, "Failed to load product."));
        setNotFound(true);
      }
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  if (isLoading) {
    return (
      <FrontendLayout>
        <section className="py-12">
          <p className="py-16 text-center text-sm text-muted-foreground">
            Loading product...
          </p>
        </section>
      </FrontendLayout>
    );
  }

  if (notFound || !product) {
    return (
      <FrontendLayout>
        <section className="py-12">
          <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <h1 className="text-2xl font-bold text-foreground">
              Product not found
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This item may be unavailable or the link is incorrect.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
            >
              Back to products
            </Link>
          </div>
        </section>
      </FrontendLayout>
    );
  }

  return (
    <>
      <FrontendLayout>
        <ProductDetailContent key={product.id} product={product} />
      </FrontendLayout>

      {/* Elite stack: How to Order → Related */}
      <OrderGuideSection />

      <FrontendLayout className="min-h-0">
        <RelatedProducts product={product} />
      </FrontendLayout>
    </>
  );
}
