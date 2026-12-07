import { Link } from "react-router-dom";
import { FaCheck } from "react-icons/fa6";

import { cn } from "@/lib/utils";

const TRACKER_STAGES = [
  { id: "placed", label: "Order Placed", state: "completed" },
  { id: "cut", label: "Sanitized Cut", state: "active" },
  { id: "pack", label: "Chilled Pack", state: "idle" },
  { id: "delivery", label: "Out for Delivery", state: "idle" },
];

/**
 * CheckoutSuccessStep
 * Elite success — order id + static tracker.
 */
export default function CheckoutSuccessStep({ orderId, onDone }) {
  return (
    <div className="text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#e8f5e9] text-[#2e7d32]">
        <FaCheck size={28} aria-hidden="true" />
      </div>

      <h2 className="mt-5 text-xl font-bold text-[#281c20] sm:text-2xl">
        Order Confirmed Successfully!
      </h2>
      <p className="mt-2 text-sm text-[#594950]">
        We&apos;ve received your order. A confirmation SMS will follow shortly
        (preview).
      </p>

      <p className="mt-4 text-sm text-[#594950]">
        Order ID{" "}
        <span className="font-extrabold tracking-wide text-[#d32323]">
          {orderId}
        </span>
      </p>

      {/* Tracker */}
      <div
        className="mx-auto mt-8 flex max-w-lg items-start justify-between gap-1 px-2"
        aria-label="Order progress"
      >
        {TRACKER_STAGES.map((stage, index) => (
          <div key={stage.id} className="flex min-w-0 flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-0.5 flex-1",
                    stage.state !== "idle" ||
                      TRACKER_STAGES[index - 1].state !== "idle"
                      ? "bg-[#d32323]"
                      : "bg-[#eddee1]",
                    TRACKER_STAGES[index - 1].state === "completed" ||
                      TRACKER_STAGES[index - 1].state === "active"
                      ? "bg-[#d32323]"
                      : "bg-[#eddee1]",
                  )}
                />
              ) : (
                <span className="flex-1" />
              )}
              <span
                className={cn(
                  "grid size-3 shrink-0 rounded-full",
                  stage.state === "completed" && "bg-[#d32323]",
                  stage.state === "active" && "bg-[#d32323] ring-4 ring-[#ffe0e5]",
                  stage.state === "idle" && "bg-[#eddee1]",
                )}
              />
              {index < TRACKER_STAGES.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-0.5 flex-1",
                    stage.state === "completed" ? "bg-[#d32323]" : "bg-[#eddee1]",
                  )}
                />
              ) : (
                <span className="flex-1" />
              )}
            </div>
            <span className="mt-2 max-w-18 text-center text-[11px] font-medium leading-tight text-[#594950] sm:text-xs">
              {stage.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b71c1c]"
        >
          Back to Home
        </button>
        <Link
          to="/products"
          className="rounded-lg border border-[#eddee1] bg-white px-5 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
