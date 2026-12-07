import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CHECKOUT_PAY_METHODS } from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import { checkoutPaymentSchema } from "@/schemas/checkout.schema";
import { cn } from "@/lib/utils";

/**
 * CheckoutPaymentStep
 * Login pattern — useForm + Zod for payment radio; Place Order via handleSubmit.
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

  const onSubmit = (data) => {
    onConfirm?.(data);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Payment</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Preview checkout — no real payment is charged yet.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5">
        <div
          className="space-y-3"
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
                  value={method.id}
                  {...register("payment")}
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

        {errors.payment?.message ? (
          <p className="mt-2 text-sm text-destructive">
            {errors.payment.message}
          </p>
        ) : null}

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
            disabled={isConfirming || isSubmitting}
            className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isConfirming || isSubmitting}
            className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60"
          >
            {isConfirming || isSubmitting
              ? "Placing order..."
              : "Place Order Now"}
          </button>
        </div>
      </form>
    </div>
  );
}
