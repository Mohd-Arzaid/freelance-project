import { CHECKOUT_STEPPER_STEPS } from "@/components/checkout/checkout-constants";
import { cn } from "@/lib/utils";

/**
 * CheckoutStepper
 * Elite 3-node stepper (Address / Slot / Payment). Success has no 4th node.
 */
export default function CheckoutStepper({ step = 1 }) {
  return (
    <ol
      className="flex items-center gap-2 rounded-xl border border-[#fee2e2] bg-[#fdf6f6] px-3 py-3 sm:gap-3 sm:px-4"
      aria-label="Checkout steps"
    >
      {CHECKOUT_STEPPER_STEPS.map((item, index) => {
        const active = item.id <= step;
        const isCurrent = item.id === step || (step === 4 && item.id === 3);

        return (
          <li key={item.id} className="flex min-w-0 flex-1 items-center gap-2">
            <div
              className={cn(
                "flex min-w-0 items-center gap-2",
                active ? "text-[#d32323]" : "text-[#8a7a7e]",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold",
                  active
                    ? "bg-[#d32323] text-white"
                    : "bg-white text-[#8a7a7e] ring-1 ring-[#ebd2d2]",
                  isCurrent && "ring-2 ring-[#d32323]/ring-offset-1",
                )}
              >
                {item.id}
              </span>
              <span className="truncate text-xs font-semibold sm:text-sm">
                {item.label}
              </span>
            </div>

            {index < CHECKOUT_STEPPER_STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "mx-1 hidden h-0.5 flex-1 rounded-full sm:block",
                  item.id < step ? "bg-[#d32323]" : "bg-[#ebd2d2]",
                )}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
