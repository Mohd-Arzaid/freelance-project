import { CHECKOUT_SLOTS } from "@/components/checkout/checkout-constants";
import { cn } from "@/lib/utils";

/**
 * CheckoutSlotStep
 * Morning / Express / Evening — active follows selected radio.
 */
export default function CheckoutSlotStep({
  selectedSlot,
  onSelectSlot,
  onBack,
  onContinue,
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Delivery Slot</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Seafood often uses morning/evening pre-book slots. Express depends on
        locality.
      </p>

      <div className="mt-5 space-y-3" role="radiogroup" aria-label="Delivery slot">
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
                name="slotChoice"
                value={slot.id}
                checked={selected}
                onChange={() => onSelectSlot?.(slot.id)}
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

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b71c1c]"
        >
          Continue to Payment
        </button>
      </div>
    </div>
  );
}
