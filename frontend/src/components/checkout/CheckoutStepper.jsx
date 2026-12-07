import { FaCheck } from "react-icons/fa6";

import { CHECKOUT_STEPPER_STEPS } from "@/components/checkout/checkout-constants";
import { cn } from "@/lib/utils";

/**
 * CheckoutStepper
 * Elite 3-node stepper — checkmarks on completed, connectors on mobile.
 */
export default function CheckoutStepper({ step = 1 }) {
  return (
    <ol
      className="flex items-center gap-1.5 rounded-xl border border-[#fee2e2] bg-[#fdf6f6] px-3 py-3 sm:gap-3 sm:px-4"
      aria-label="Checkout steps"
    >
      {CHECKOUT_STEPPER_STEPS.map((item, index) => {
        const completed = item.id < step;
        const isCurrent = item.id === step || (step === 4 && item.id === 3);
        const active = item.id <= step;

        return (
          <li key={item.id} className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
            <div
              className={cn(
                "flex min-w-0 items-center gap-1.5 sm:gap-2",
                active ? "text-[#d32323]" : "text-[#8a7a7e]",
              )}
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors motion-reduce:transition-none",
                  completed || isCurrent
                    ? "bg-[#d32323] text-white"
                    : "bg-white text-[#8a7a7e] ring-1 ring-[#ebd2d2]",
                  isCurrent && "ring-2 ring-[#d32323] ring-offset-1",
                )}
              >
                {completed ? (
                  <FaCheck size={11} aria-hidden="true" />
                ) : (
                  item.id
                )}
              </span>
              <span className="truncate text-xs font-semibold sm:text-sm">
                {item.label}
              </span>
            </div>

            {index < CHECKOUT_STEPPER_STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "mx-0.5 h-0.5 min-w-3 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none sm:mx-1",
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
