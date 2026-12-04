import { Link } from "react-router-dom";
import { FiPackage } from "react-icons/fi";

// Customer product card — fashion shop layout, Elite NonVeg pricing
export default function ProductCard({ product }) {
  const showMrp =
    typeof product.maxRetailPrice === "number" &&
    product.maxRetailPrice > product.price;

  const weightLabel =
    product.netWeight != null && product.unit
      ? `${product.netWeight}${product.unit}`
      : null;

  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/products/${product.slug}`}>
        <div className="relative aspect-4/5 overflow-hidden bg-surface">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-muted-foreground">
              <FiPackage size={36} />
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/products/${product.slug}`}>
          <h3 className="line-clamp-2 text-base font-semibold text-foreground transition-colors group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {weightLabel ? (
          <p className="mt-1 text-sm text-muted-foreground">{weightLabel}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-baseline gap-2">
          <p className="text-lg font-bold text-foreground">₹{product.price}</p>
          {showMrp ? (
            <p className="text-sm text-muted-foreground line-through">
              ₹{product.maxRetailPrice}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
