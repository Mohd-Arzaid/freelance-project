import { Link } from "react-router-dom";
import { FiMinus, FiPackage, FiPlus, FiTrash2 } from "react-icons/fi";

/**
 * CartLineItem
 * Compact Elite-style row — image, name, cut, unit ₹, stepper, line total, remove.
 */
export default function CartLineItem({ item, onUpdateQuantity, onRemove }) {
  const lineTotal = item.price * item.quantity;

  return (
    <article className="flex gap-3 border-b border-[#f2f2f2] py-4 last:border-b-0 sm:gap-4">
      <Link
        to={`/products/${item.slug}`}
        className="size-20 shrink-0 overflow-hidden rounded-lg bg-[#f4eaeb] sm:size-24"
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="size-full object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-muted-foreground">
            <FiPackage size={24} />
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/products/${item.slug}`}>
              <h2 className="line-clamp-2 text-sm font-semibold text-[#281c20] transition hover:text-[#d32323] sm:text-base">
                {item.name}
              </h2>
            </Link>
            <span className="mt-1.5 inline-block rounded-full bg-[#fff0f2] px-2.5 py-0.5 text-xs font-medium text-[#d32323]">
              Cut: {item.selectedCut}
            </span>
            <p className="mt-2 text-sm font-bold text-[#d32323]">
              ₹{item.price}
            </p>
          </div>

          <p className="shrink-0 text-sm font-bold text-[#281c20] sm:text-base">
            ₹{lineTotal}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center overflow-hidden rounded-full bg-[#f4f4f5]">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="grid size-[26px] place-items-center text-[#281c20] transition hover:bg-[#e8e8ea] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <FiMinus size={12} />
            </button>
            <span className="min-w-8 text-center text-sm font-semibold text-[#281c20]">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.maxStock}
              className="grid size-[26px] place-items-center text-[#281c20] transition hover:bg-[#e8e8ea] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <FiPlus size={12} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#d32323] transition hover:opacity-80"
          >
            <FiTrash2 size={14} />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
