import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiMinus, FiPackage, FiPlus } from "react-icons/fi";
import { IoBagAddOutline } from "react-icons/io5";
import toast from "react-hot-toast";

import Breadcrumb from "@/components/ui/breadcrumb";
import Button from "@/components/ui/button";
import FrontendLayout from "@/pages/FrontendLayout";
import { getProductBySlug } from "@/api-services/product.service";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const TRUST_LINES = [
  "Cut after order",
  "Hygienic packing",
  "Hyderabad delivery",
];

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

function ProductDetailContent({ product }) {
  const addItem = useCartStore((state) => state.addItem);

  const cuttingOptions = Array.isArray(product.cuttingOptions)
    ? product.cuttingOptions.filter(Boolean)
    : [];

  const inStock = product.stock > 0;
  const maxQty = inStock ? product.stock : 0;

  const [selectedCut, setSelectedCut] = useState(cuttingOptions[0] || "");
  const [quantity, setQuantity] = useState(inStock ? 1 : 0);

  const handleAddToCart = () => {
    if (!inStock) return;

    addItem({
      product,
      selectedCut: selectedCut || "Standard",
      quantity,
    });
    toast.success("Added to cart");
  };

  const showMrp =
    typeof product.maxRetailPrice === "number" &&
    product.maxRetailPrice > product.price;

  const weightLabel =
    product.netWeight != null && product.unit
      ? `${product.netWeight}${product.unit}`
      : null;

  const categoryName =
    product.category && typeof product.category === "object"
      ? product.category.name
      : null;

  const lineTotal = product.price * quantity;

  const decreaseQty = () => {
    if (!inStock) return;
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQty = () => {
    if (!inStock) return;
    setQuantity((prev) => Math.min(maxQty, prev + 1));
  };

  return (
    <section className="py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Products", href: "/products" },
          { label: product.name },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative h-87.5 w-full overflow-hidden rounded-2xl bg-surface sm:h-125">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted-foreground">
              <FiPackage size={48} />
            </span>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:h-fit">
          <div className="flex flex-wrap items-center gap-3">
            {product.isPrebook ? (
              <span className="rounded-lg bg-surface px-3 py-1 text-sm font-medium text-muted-foreground">
                Pre-book
              </span>
            ) : null}
            {!inStock ? (
              <span className="rounded-lg bg-surface px-3 py-1 text-sm font-medium text-muted-foreground">
                Out of stock
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <p className="text-2xl font-bold text-foreground sm:text-3xl">
              ₹{product.price}
            </p>
            {showMrp ? (
              <p className="text-lg text-muted-foreground line-through">
                ₹{product.maxRetailPrice}
              </p>
            ) : null}
          </div>

          {(weightLabel || categoryName) && (
            <p className="mt-4 text-sm text-muted-foreground">
              {[weightLabel, categoryName].filter(Boolean).join(" · ")}
            </p>
          )}

          {product.description ? (
            <p className="mt-6 leading-8 text-muted-foreground">
              {product.description}
            </p>
          ) : null}

          {cuttingOptions.length > 0 ? (
            <div className="mt-8">
              <p className="mb-3 font-semibold text-foreground">Select cut</p>
              <div className="flex flex-wrap gap-3">
                {cuttingOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedCut(option)}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-medium transition",
                      selectedCut === option
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground hover:border-primary",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-8">
            <p className="mb-3 font-semibold text-foreground">Quantity</p>
            <div className="inline-flex items-center gap-1 rounded-lg border border-border">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={!inStock || quantity <= 1}
                onClick={decreaseQty}
                className="flex h-11 w-11 items-center justify-center text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FiMinus size={16} />
              </button>
              <span className="min-w-10 text-center text-sm font-semibold text-foreground">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!inStock || quantity >= maxQty}
                onClick={increaseQty}
                className="flex h-11 w-11 items-center justify-center text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FiPlus size={16} />
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-surface p-4">
            <p className="text-sm text-foreground">
              <span className="font-semibold">Selected cut:</span>{" "}
              {selectedCut || "Standard"}
            </p>
            <p className="mt-2 text-sm text-foreground">
              <span className="font-semibold">Quantity:</span> {quantity}
            </p>
            <p className="mt-2 text-sm text-foreground">
              <span className="font-semibold">Total:</span> ₹{lineTotal}
            </p>
          </div>

          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            {TRUST_LINES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>

          <div className="mt-8">
            <Button
              type="button"
              disabled={!inStock}
              leftIcon={<IoBagAddOutline size={20} />}
              className="w-full px-20 sm:w-fit"
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
            <Link
              to="/cart"
              className="mt-4 block text-sm font-medium text-primary hover:underline sm:inline-block sm:mt-0 sm:ml-4"
            >
              View cart
            </Link>
          </div>
        </div>
      </div>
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
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <section className="py-12">
            <p className="py-16 text-center text-sm text-muted-foreground">
              Loading product...
            </p>
          </section>
        </div>
      </FrontendLayout>
    );
  }

  if (notFound || !product) {
    return (
      <FrontendLayout>
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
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
        </div>
      </FrontendLayout>
    );
  }

  return (
    <FrontendLayout>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <ProductDetailContent key={product.id} product={product} />
      </div>
    </FrontendLayout>
  );
}
