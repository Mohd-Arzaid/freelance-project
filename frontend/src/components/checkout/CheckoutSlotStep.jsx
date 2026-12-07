import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CHECKOUT_SLOTS } from "@/components/checkout/checkout-constants";
import { checkoutSlotSchema } from "@/schemas/checkout.schema";
import { cn } from "@/lib/utils";

/**
 * CheckoutSlotStep
 * Login pattern — useForm + Zod for slot radio.
 */
export default function CheckoutSlotStep({
  defaultSlot = "morning",
  onBack,
  onContinue,
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSlotSchema),
    defaultValues: {
      slot: defaultSlot,
    },
  });

  const selectedSlot = watch("slot");

  const onSubmit = (data) => {
    onContinue?.(data);
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Delivery Slot</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Seafood often uses morning/evening pre-book slots. Express depends on
        locality.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5">
        <div
          className="space-y-3"
          role="radiogroup"
          aria-label="Delivery slot"
        >
          {CHECKOUT_SLOTS.map((slot) => {
            const selected = selectedSlot === slot.id;

            return (
              <label
                key={slot.id}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-4 transition",
                  selected
                    ? "border-[#d32323] bg-[#fef7f7]"
                    : "border-[#eddee1] bg-white hover:border-[#d32323]",
                )}
              >
                <input
                  type="radio"
                  value={slot.id}
                  {...register("slot")}
                  className="mt-1 accent-[#d32323]"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#281c20]">
                    {slot.label}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-[#d32323]">
                    {slot.time}
                  </span>
                  <span className="mt-1 block text-xs text-[#594950]">
                    {slot.hint}
                  </span>
                </span>
              </label>
            );
          })}
        </div>

        {errors.slot?.message ? (
          <p className="mt-2 text-sm text-destructive">{errors.slot.message}</p>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b71c1c] disabled:opacity-60"
          >
            Continue to Payment
          </button>
        </div>
      </form>
    </div>
  );
}
