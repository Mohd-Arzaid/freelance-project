import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FiChevronDown, FiMinus, FiPlus } from "react-icons/fi";

import ProductShareRow from "@/components/product-detail/ProductShareRow";
import {
  getCutIcon,
  getNutritionForProduct,
  getPreparationForProduct,
  getWeightLabel,
} from "@/components/product-detail/product-detail-content";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

/**
 * ProductBuyPanel
 * Elite details column — price, cut details menu, pack stepper, buy, copy, share.
 */
export default function ProductBuyPanel({ product }) {
  const addItem = useCartStore((state) => state.addItem);
  const cutMenuRef = useRef(null);

  const cuttingOptions = Array.isArray(product.cuttingOptions)
    ? product.cuttingOptions.filter(Boolean)
    : [];

  const inStock = product.stock > 0;
  const maxQty = inStock ? product.stock : 0;

  const [selectedCut, setSelectedCut] = useState(cuttingOptions[0] || "");
  const [quantity, setQuantity] = useState(inStock ? 1 : 0);
  const [isCutOpen, setIsCutOpen] = useState(false);
  const [status, setStatus] = useState("");

  const showMrp =
    typeof product.maxRetailPrice === "number" &&
    product.maxRetailPrice > product.price;

  const weightLabel = getWeightLabel(product);
  const nutrition = getNutritionForProduct(product);
  const preparation = getPreparationForProduct(product);
  const lineTotal = product.price * quantity;
  const SelectedCutIcon = getCutIcon(selectedCut);

  useEffect(() => {
    if (!isCutOpen) return undefined;

    const handlePointer = (event) => {
      if (!cutMenuRef.current?.contains(event.target)) {
        setIsCutOpen(false);
      }
    };

    const handleKey = (event) => {
      if (event.key === "Escape") setIsCutOpen(false);
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isCutOpen]);

  const handleAddToCart = () => {
    if (!inStock) return;

    addItem({
      product,
      selectedCut: selectedCut || "Standard",
      quantity,
    });
    toast.success("Added to cart");
    setStatus(`Added ${quantity} × ${product.name} to cart`);
  };

  const decreaseQty = () => {
    if (!inStock) return;
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQty = () => {
    if (!inStock) return;
    setQuantity((prev) => Math.min(maxQty, prev + 1));
  };

  return (
    <div className="min-w-0 lg:sticky lg:top-24 lg:h-fit">
      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {product.isPrebook ? (
          <span className="rounded-lg bg-[#fff0f2] px-3 py-1 text-xs font-medium text-[#d32323]">
            Pre-book
          </span>
        ) : null}
        {!inStock ? (
          <span className="rounded-lg bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
            Out of stock
          </span>
        ) : null}
      </div>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#281c20] sm:text-[1.65rem]">
        {product.name}
      </h1>

      {/* Price + pack */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p className="text-[1.65rem] font-bold text-[#d32323]">
          ₹{product.price}
        </p>
        {showMrp ? (
          <del
            className="text-base text-[#8a7a7e]"
            aria-label={`Regular price ₹${product.maxRetailPrice}`}
          >
            ₹{product.maxRetailPrice}
          </del>
        ) : null}
        {weightLabel ? (
          <span className="rounded-full bg-[#e6f1f8] px-3 py-1 text-sm font-medium text-[#17364a]">
            {weightLabel}
          </span>
        ) : null}
      </div>

      {/* Order panel */}
      <div className="mt-6 rounded-xl border border-[#f3dce2] bg-[#fff7f8] p-4 sm:p-5">
        {/* Cut picker */}
        {cuttingOptions.length > 0 ? (
          <fieldset className="mb-4 border-0 p-0">
            <legend className="mb-2 text-sm font-semibold text-[#281c20]">
              Choose Your Cutting Style
            </legend>

            <div className="relative" ref={cutMenuRef}>
              <button
                type="button"
                aria-expanded={isCutOpen}
                aria-controls="cutOptions"
                onClick={() => setIsCutOpen((open) => !open)}
                className="flex w-full items-center gap-3 rounded-lg border border-[#eddee1] bg-white px-3 py-2.5 text-left text-sm transition hover:border-[#d32323]"
              >
                <SelectedCutIcon
                  size={18}
                  className="shrink-0 text-[#d32323]"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 font-medium text-[#281c20]">
                  {selectedCut || "Select cut"}
                </span>
                <b className="shrink-0 text-[#d32323]">₹{product.price}</b>
                <FiChevronDown
                  size={16}
                  className={cn(
                    "shrink-0 text-[#594950] transition-transform",
                    isCutOpen && "rotate-180",
                  )}
                />
              </button>

              {isCutOpen ? (
                <div
                  id="cutOptions"
                  className="absolute z-20 mt-2 grid w-full grid-cols-1 gap-2 rounded-xl border border-[#eddee1] bg-white p-2 shadow-lg sm:grid-cols-2"
                  role="listbox"
                  aria-label="Cutting styles"
                >
                  {cuttingOptions.map((option) => {
                    const Icon = getCutIcon(option);
                    const selected = option === selectedCut;

                    return (
                      <button
                        key={option}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSelectedCut(option);
                          setIsCutOpen(false);
                        }}
                        className={cn(
                          "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition",
                          selected
                            ? "border-[#d32323] bg-[#ffe9ee]"
                            : "border-[#eddee1] bg-white hover:border-[#d32323] hover:bg-[#fff0f2]",
                        )}
                      >
                        <Icon
                          size={16}
                          className="shrink-0 text-[#d32323]"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 font-medium text-[#281c20]">
                          {option}
                        </span>
                        <b className="shrink-0 text-[#d32323]">
                          ₹{product.price}
                        </b>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            <small className="mt-2 block text-xs text-[#8a7a7e]">
              Cutting styles use the pack price shown above.
            </small>
          </fieldset>
        ) : null}

        {/* Purchase row */}
        <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-end">
          <div className="pack-picker">
            <p className="mb-2 text-sm font-semibold text-[#281c20]">Packs</p>
            <div className="inline-grid grid-cols-[42px_48px_42px] overflow-hidden rounded-lg border border-[#eddee1] bg-white">
              <button
                type="button"
                aria-label="Remove one pack"
                disabled={!inStock || quantity <= 1}
                onClick={decreaseQty}
                className="grid h-11 place-items-center bg-[#fff0f2] text-[#d32323] transition hover:bg-[#d32323] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiMinus size={15} />
              </button>
              <span
                id="productQuantity"
                className="grid h-11 place-items-center border-x border-[#eddee1] text-sm font-semibold text-[#281c20]"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Add one pack"
                disabled={!inStock || quantity >= maxQty}
                onClick={increaseQty}
                className="grid h-11 place-items-center bg-[#fff0f2] text-[#d32323] transition hover:bg-[#d32323] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiPlus size={15} />
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={handleAddToCart}
            className="h-11 flex-1 rounded-lg bg-[#d32323] px-5 text-base font-semibold text-white transition hover:bg-[#b71c1c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {inStock ? `Add to cart ₹${lineTotal}` : "Out of stock"}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <Link
            to="/cart"
            className="font-medium text-[#d32323] hover:underline"
          >
            View cart
          </Link>
          {status ? (
            <p className="text-[#594950]" role="status">
              {status}
            </p>
          ) : null}
        </div>
      </div>

      {/* Description */}
      {product.description ? (
        <div className="product-copy mt-6">
          <h2 className="text-base font-semibold text-[#281c20]">Description</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#594950]">
            {product.description}
          </p>
        </div>
      ) : null}

      {/* Nutrition */}
      <div className="mt-5">
        <h2 className="text-base font-semibold text-[#281c20]">Nutrition</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
          {nutrition.map((item) => (
            <li
              key={item}
              className="text-sm font-medium text-[#17364a] before:mr-1.5 before:content-['•']"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Prep + code */}
      <dl className="mt-5 space-y-3 rounded-xl border border-[#f3dce2] bg-[#fff7f8] p-4 text-sm">
        <div>
          <dt className="font-semibold text-[#281c20]">Preparation</dt>
          <dd className="mt-1 text-[#594950]">{preparation}</dd>
        </div>
        {product.productCode ? (
          <div>
            <dt className="font-semibold text-[#281c20]">Product Code</dt>
            <dd className="mt-1 text-[#594950]">{product.productCode}</dd>
          </div>
        ) : null}
      </dl>

      <ProductShareRow product={product} />
    </div>
  );
}
