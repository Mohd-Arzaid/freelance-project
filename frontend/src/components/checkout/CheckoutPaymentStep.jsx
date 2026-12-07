import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  FaCreditCard,
  FaIndianRupeeSign,
  FaMoneyBillWave,
} from "react-icons/fa6";

import {
  CHECKOUT_PAYMENT_FORM_ID,
  CHECKOUT_PAY_METHODS,
} from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import { checkoutPaymentSchema } from "@/schemas/checkout.schema";
import { cn } from "@/lib/utils";

const PAYMENT_ICONS = {
  upi: FaIndianRupeeSign,
  cod: FaMoneyBillWave,
  card: FaCreditCard,
};

/**
 * CheckoutPaymentStep
 * Elite payment hero — icon method cards, secure chip, blush total.
 */
export default function CheckoutPaymentStep({
  defaultPayment = "upi",
  subtotal = 0,
  couponCode = "",
  onBack,
  onConfirm,
  isConfirming = false,
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutPaymentSchema),
    defaultValues: {
      payment: defaultPayment,
    },
  });

  const selectedPayment = watch("payment");
  const bill = computeCartBill({ subtotal, couponCode });
  const busy = isConfirming || isSubmitting;

  const billEcho = [
    bill.deliveryFee === 0 ? "Delivery FREE" : `Delivery ₹${bill.deliveryFee}`,
    bill.discount > 0 ? `Discount −₹${bill.discount}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const onSubmit = (data) => {
    onConfirm?.(data);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Payment</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Choose how you want to pay for this order.
      </p>

      <form
        id={CHECKOUT_PAYMENT_FORM_ID}
        onSubmit={handleSubmit(onSubmit)}
        className="mt-5"
      >
        <div
          className="space-y-3"
          role="radiogroup"
          aria-label="Payment method"
        >
          {CHECKOUT_PAY_METHODS.map((method) => {
            const selected = selectedPayment === method.id;
            const Icon = PAYMENT_ICONS[method.icon] || FaIndianRupeeSign;

            return (
              <label
                key={method.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition motion-reduce:transition-none",
                  selected
                    ? "border-[#d32323] bg-[#fef7f7] shadow-[0_4px_14px_rgba(211,35,35,0.12)]"
                    : "border-[#eddee1] bg-white hover:-translate-y-0.5 hover:border-[#d32323] motion-reduce:hover:translate-y-0",
                )}
              >
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-xl transition-colors",
                    selected
                      ? "bg-[#d32323] text-white"
                      : "bg-[#fff0f2] text-[#d32323]",
                  )}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#281c20]">
                    {method.label}
                  </span>
                  <span className="mt-1 block text-xs text-[#594950]">
                    {method.hint}
                  </span>
                </span>

                <input
                  type="radio"
                  value={method.id}
                  {...register("payment")}
                  className="size-4 shrink-0 accent-[#d32323]"
                />
              </label>
            );
          })}
        </div>

        {errors.payment?.message ? (
          <p className="mt-2 text-sm text-destructive">
            {errors.payment.message}
          </p>
        ) : null}

        <div className="mt-5 rounded-2xl border border-[#f3dce2] bg-[#fff7f8] p-4">
          <p className="text-xs font-semibold tracking-wide text-[#594950] uppercase">
            Amount payable
          </p>
          <p className="mt-1 text-[1.65rem] font-extrabold text-[#d32323]">
            ₹{bill.toPay}
          </p>
          {billEcho ? (
            <p className="mt-1 text-xs text-[#594950]">{billEcho}</p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <button
            type="button"
            onClick={onBack}
            disabled={busy}
            className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] disabled:opacity-50"
          >
            Back
          </button>

          {/* Desktop Place Order — mobile uses sticky bar on CheckoutPage */}
          <button
            type="submit"
            disabled={busy}
            className="hidden w-full rounded-lg bg-[#d32323] py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60 lg:block lg:max-w-xs"
          >
            {busy ? "Placing order..." : "Place Order Now"}
          </button>
        </div>
      </form>
    </div>
  );
}
