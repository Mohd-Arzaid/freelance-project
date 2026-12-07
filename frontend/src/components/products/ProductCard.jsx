import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaCartShopping } from "react-icons/fa6";
import { FiPackage } from "react-icons/fi";

import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

function PriceLabel({ price, maxRetailPrice, onOverlay = false, className }) {
  const showMrp =
    typeof maxRetailPrice === "number" && maxRetailPrice > price;

  return (
    <span
      className={cn(
        "mt-2 inline-flex flex-wrap items-baseline justify-center gap-2",
        className,
      )}
    >
      <span
        className={cn(
          "text-lg font-extrabold leading-tight",
          onOverlay ? "text-white" : "text-brand",
        )}
      >
        ₹{price}
      </span>
      {showMrp ? (
        <del
          className={cn(
            "text-sm",
            onOverlay ? "text-white/70" : "text-muted-foreground",
          )}
          aria-label={`Regular price ₹${maxRetailPrice}`}
        >
          ₹{maxRetailPrice}
        </del>
      ) : null}
    </span>
  );
}

/**
 * ProductCard
 * Elite seller-showcase style — photo expand, overlay cart, MRP discount badge.
 */
export default function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);

  const showMrp =
    typeof product.maxRetailPrice === "number" &&
    product.maxRetailPrice > product.price;

  const discountPercent = showMrp
    ? Math.round(
        ((product.maxRetailPrice - product.price) / product.maxRetailPrice) *
          100,
      )
    : 0;

  const weightLabel =
    product.netWeight != null && product.unit
      ? `${product.netWeight}${product.unit}`
      : null;

  const stock = Math.max(0, Number(product.stock) || 0);
  const hasStock = stock > 0;

  const defaultCut =
    Array.isArray(product.cuttingOptions) && product.cuttingOptions.length > 0
      ? product.cuttingOptions[0]
      : "Standard";

  const handleAddToCart = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!hasStock) {
      toast.error("Out of stock");
      return;
    }

    addItem({
      product: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image || "",
        price: product.price,
        stock,
      },
      selectedCut: defaultCut,
      quantity: 1,
    });
    toast.success("Added to cart");
  };

  return (
    <article
      className={cn(
        "group relative flex min-h-80 flex-col overflow-hidden rounded-[11px] border border-[#f1d4d6] bg-white shadow-[0_8px_22px_rgba(46,61,33,0.08)] transition-[border-color,box-shadow] duration-300",
        "hover:border-[#f3263d] hover:shadow-[0_12px_28px_rgba(15,55,91,0.15)]",
        "focus-within:border-[#f3263d] focus-within:shadow-[0_12px_28px_rgba(15,55,91,0.15)]",
      )}
    >
      {/* Full-card link */}
      <Link
        to={`/products/${product.slug}`}
        className="absolute inset-0 z-2"
        aria-label={product.name}
      />

      {/* Photo */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-0 h-[clamp(155px,18vw,220px)] overflow-hidden bg-[#dfe5d7] transition-[height] duration-350 ease-out",
          "group-hover:h-full group-focus-within:h-full",
          "[@media(hover:none)]:h-full",
          "motion-reduce:transition-none",
        )}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className={cn(
              "block size-full object-cover transition-transform duration-450 ease-out",
              "group-hover:scale-[1.045] group-focus-within:scale-[1.045]",
              "motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100",
            )}
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-muted-foreground">
            <FiPackage size={36} />
          </span>
        )}
      </div>

      {/* Discount badge */}
      {discountPercent > 0 ? (
        <span className="pointer-events-none absolute inset-x-2 top-2 z-4 flex justify-end">
          <span className="rounded-full bg-[#ffc64d] px-2.5 py-1 text-[11px] font-extrabold text-[#261d12]">
            {discountPercent}% OFF
          </span>
        </span>
      ) : null}

      {/* Idle info */}
      <div
        className={cn(
          "relative z-1 mt-[clamp(155px,18vw,220px)] flex min-h-36 flex-1 flex-col items-center bg-white px-4 pb-5 pt-4 text-center transition-opacity duration-200",
          "group-hover:opacity-0 group-focus-within:opacity-0",
          "[@media(hover:none)]:opacity-0",
          "motion-reduce:transition-none",
        )}
      >
        <h3 className="mb-2 line-clamp-2 text-base font-extrabold leading-tight text-[#202020] sm:text-lg">
          {product.name}
        </h3>

        {product.description ? (
          <p className="mx-auto line-clamp-2 max-w-62.5 text-sm leading-relaxed text-[#777]">
            {product.description}
          </p>
        ) : null}

        {weightLabel ? (
          <small className="mt-2 text-xs text-muted-foreground">
            {weightLabel}
          </small>
        ) : null}

        <PriceLabel
          price={product.price}
          maxRetailPrice={product.maxRetailPrice}
        />
      </div>

      {/* Overlay */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-3 flex items-end justify-between gap-2.5 bg-linear-to-b from-transparent from-28% to-[rgba(12,25,34,0.87)] px-[1.15rem] py-5 text-white opacity-0 transition-opacity duration-250",
          "group-hover:opacity-100 group-focus-within:opacity-100",
          "[@media(hover:none)]:opacity-100",
          "motion-reduce:transition-none",
        )}
      >
        <div className="min-w-0">
          <span
            className="block line-clamp-2 text-base font-extrabold leading-tight sm:text-lg"
            aria-hidden="true"
          >
            {product.name}
          </span>
          <PriceLabel
            price={product.price}
            maxRetailPrice={product.maxRetailPrice}
            onOverlay
            className="mt-1 justify-start"
          />
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!hasStock}
          aria-label={
            hasStock
              ? `Add ${product.name} to cart`
              : `${product.name} is out of stock`
          }
          className={cn(
            "relative z-4 grid size-11.5 shrink-0 place-items-center rounded-lg bg-white text-[#333] transition",
            "pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto",
            "[@media(hover:none)]:pointer-events-auto",
            hasStock
              ? "cursor-pointer hover:-translate-y-0.5 hover:text-brand"
              : "cursor-not-allowed opacity-50",
            "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white",
            "motion-reduce:hover:translate-y-0",
          )}
        >
          <FaCartShopping size={18} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
