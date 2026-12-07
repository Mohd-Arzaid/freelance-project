import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiX } from "react-icons/fi";

import {
  computeCartBill,
  normalizeCouponInput,
} from "@/components/cart/cart-pricing";
import { cn } from "@/lib/utils";

/**
 * CartSummary
 * Coupon + Elite bill rows + Proceed to Checkout CTA.
 */
export default function CartSummary({ subtotal, couponCode, onApplyCoupon }) {
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const bill = computeCartBill({ subtotal, couponCode });

  const handleCheckout = () => {
    navigate("/checkout", { state: { couponCode: couponCode || "" } });
  };

  const handleApply = (event) => {
    event.preventDefault();
    const code = normalizeCouponInput(input);

    if (!code) {
      setError("Enter a coupon code");
      return;
    }

    const next = computeCartBill({ subtotal, couponCode: code });
    if (!next.couponValid) {
      setError("Invalid coupon code");
      return;
    }

    setError("");
    onApplyCoupon?.(code);
  };

  const handleClear = () => {
    setInput("");
    setError("");
    onApplyCoupon?.("");
  };

  return (
    <aside className="h-fit rounded-2xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.06)] lg:sticky lg:top-24">
      <h2 className="text-lg font-bold text-[#281c20]">Bill Summary</h2>

      {/* Coupon */}
      <form onSubmit={handleApply} className="mt-4 rounded-xl bg-[#f7f7f8] p-3">
        <label
          htmlFor="cartCoupon"
          className="text-xs font-semibold tracking-wide text-[#594950] uppercase"
        >
          Coupon
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="cartCoupon"
            type="text"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError("");
            }}
            placeholder="ELITE20 / FREEDEL"
            className="min-w-0 flex-1 rounded-lg border border-[#e7e7e7] bg-white px-3 py-2 text-sm text-[#1a1a1a] outline-none placeholder:text-[#62585a] focus:border-[#d32323]"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-[#281c20] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#3a2a30]"
          >
            Apply
          </button>
        </div>
        {error ? (
          <p className="mt-2 text-xs text-[#d32323]" role="status">
            {error}
          </p>
        ) : null}
        {bill.couponCode ? (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-xs font-medium text-[#2e7d32]">
            {bill.couponCode} applied
            <button
              type="button"
              onClick={handleClear}
              aria-label="Remove coupon"
              className="rounded-full p-0.5 hover:bg-black/5"
            >
              <FiX size={12} />
            </button>
          </div>
        ) : null}
      </form>

      {/* Bill rows */}
      <div className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between text-[#594950]">
          <span>Item Subtotal</span>
          <span>₹{bill.subtotal}</span>
        </div>

        {bill.discount > 0 ? (
          <div className="flex justify-between text-[#2e7d32]">
            <span>Special Discount</span>
            <span>−₹{bill.discount}</span>
          </div>
        ) : null}

        <div className="flex justify-between text-[#594950]">
          <span>Delivery Fee</span>
          <span
            className={cn(bill.deliveryFee === 0 && "font-semibold text-[#2e7d32]")}
          >
            {bill.deliveryFee === 0 ? "FREE" : `₹${bill.deliveryFee}`}
          </span>
        </div>

        <div className="flex justify-between text-[#594950]">
          <span>Hygiene Packaging</span>
          <span className="font-semibold text-[#2e7d32]">
            {bill.packagingLabel}
          </span>
        </div>

        <div className="border-t border-[#eddee1] pt-3">
          <div className="flex justify-between text-base font-extrabold text-[#281c20]">
            <span>To Pay</span>
            <span>₹{bill.toPay}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCheckout}
        className="mt-5 w-full rounded-lg bg-[#d32323] py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c]"
      >
        Proceed to Checkout
      </button>

      <Link
        to="/products"
        className="mt-4 block text-center text-sm font-medium text-[#d32323] hover:underline"
      >
        Continue Shopping
      </Link>

      <div className="mt-5 rounded-xl bg-[#fff7f8] p-3 text-xs leading-relaxed text-[#594950]">
        Cut after order
        <br />
        Hygienic packing
        <br />
        Hyderabad delivery
      </div>
    </aside>
  );
}
