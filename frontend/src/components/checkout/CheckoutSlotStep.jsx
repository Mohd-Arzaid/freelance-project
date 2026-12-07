import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FaBolt, FaMoon, FaSun } from "react-icons/fa6";

import { CHECKOUT_SLOTS } from "@/components/checkout/checkout-constants";
import { checkoutSlotSchema } from "@/schemas/checkout.schema";
import { cn } from "@/lib/utils";

const SLOT_ICONS = {
  morning: FaSun,
  express: FaBolt,
  evening: FaMoon,
};

/**
 * CheckoutSlotStep
 * Elite slot cards — icon wells + cart-weight Continue.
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
            const Icon = SLOT_ICONS[slot.icon] || FaSun;

            return (
              <label
                key={slot.id}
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
                    {slot.label}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-[#d32323]">
                    {slot.time}
                  </span>
                  <span className="mt-1 block text-xs text-[#594950]">
                    {slot.hint}
                  </span>
                </span>

                <input
                  type="radio"
                  value={slot.id}
                  {...register("slot")}
                  className="size-4 shrink-0 accent-[#d32323]"
                />
              </label>
            );
          })}
        </div>

        {errors.slot?.message ? (
          <p className="mt-2 text-sm text-destructive">{errors.slot.message}</p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="order-2 rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] sm:order-1"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="order-1 w-full rounded-lg bg-[#d32323] py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60 sm:order-2 sm:max-w-xs"
          >
            Continue to Payment
          </button>
        </div>
      </form>
    </div>
  );
}
