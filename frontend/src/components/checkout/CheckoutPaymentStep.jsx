import { CHECKOUT_PAY_METHODS } from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import { cn } from "@/lib/utils";

/**
 * CheckoutPaymentStep
 * UPI / COD / Card + To Pay + Place Order.
 */
export default function CheckoutPaymentStep({
  selectedPayment,
  onSelectPayment,
  subtotal = 0,
  couponCode = "",
  onBack,
  onConfirm,
  isConfirming = false,
}) {
  const bill = computeCartBill({ subtotal, couponCode });

  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Payment</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Preview checkout — no real payment is charged yet.
      </p>

      <div
        className="mt-5 space-y-3"
        role="radiogroup"
        aria-label="Payment method"
      >
        {CHECKOUT_PAY_METHODS.map((method) => {
          const selected = selectedPayment === method.id;

          return (
            <label
              key={method.id}
              className={cn(
                "flex cursor-pointer gap-3 rounded-xl border p-4 transition",
                selected
                  ? "border-[#d32323] bg-[#fef7f7]"
                  : "border-[#eddee1] bg-white hover:border-[#d32323]",
              )}
            >
              <input
                type="radio"
                name="payMethod"
                value={method.id}
                checked={selected}
                onChange={() => onSelectPayment?.(method.id)}
                className="mt-1 accent-[#d32323]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#281c20]">
                  {method.label}
                </span>
                <span className="mt-1 block text-xs text-[#594950]">
                  {method.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl bg-[#f7f7f8] px-4 py-3">
        <p className="text-xs font-semibold tracking-wide text-[#594950] uppercase">
          Amount payable
        </p>
        <p className="mt-1 text-[1.35rem] font-extrabold text-[#d32323]">
          ₹{bill.toPay}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isConfirming}
          className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isConfirming}
          className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60"
        >
          {isConfirming ? "Placing order..." : "Place Order Now"}
        </button>
      </div>
    </div>
  );
}
