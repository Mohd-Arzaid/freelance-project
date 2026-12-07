import { Link } from "react-router-dom";
import { FaCheck } from "react-icons/fa6";

import {
  getPaymentMeta,
  getSlotMeta,
} from "@/components/checkout/checkout-constants";
import { cn } from "@/lib/utils";

const TRACKER_STAGES = [
  { id: "placed", label: "Order Placed", state: "completed" },
  { id: "cut", label: "Sanitized Cut", state: "active" },
  { id: "pack", label: "Chilled Pack", state: "idle" },
  { id: "delivery", label: "Out for Delivery", state: "idle" },
];

/**
 * CheckoutSuccessStep
 * Elite receipt — order id, tracker, snapshot echo.
 */
export default function CheckoutSuccessStep({
  orderId,
  onDone,
  snapshot = null,
}) {
  const itemCount = snapshot?.items?.length || 0;
  const toPay = snapshot?.bill?.toPay;
  const paymentMeta = snapshot?.payment
    ? getPaymentMeta(snapshot.payment)
    : null;
  const slotMeta = snapshot?.slot ? getSlotMeta(snapshot.slot) : null;
  const locality = snapshot?.address?.locality;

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

      <div
        className="mx-auto mt-8 max-w-lg rounded-2xl border border-[#eddee1] bg-[#fdf6f6] p-4"
        aria-label="Order progress"
      >
        <div className="flex items-start justify-between gap-1 px-1">
          {TRACKER_STAGES.map((stage, index) => (
            <div
              key={stage.id}
              className="flex min-w-0 flex-1 flex-col items-center"
            >
              <div className="flex w-full items-center">
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-0.5 flex-1",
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
                    stage.state === "active" &&
                      "bg-[#d32323] ring-4 ring-[#ffe0e5]",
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
      </div>

      {snapshot ? (
        <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-[#f3dce2] bg-[#fff7f8] p-4 text-left">
          <p className="text-xs font-bold tracking-wider text-[#d32323] uppercase">
            Order receipt
          </p>
          <div className="mt-3 space-y-2 text-sm text-[#594950]">
            <div className="flex justify-between gap-3">
              <span>Items</span>
              <span className="font-semibold text-[#281c20]">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </span>
            </div>
            {typeof toPay === "number" ? (
              <div className="flex justify-between gap-3">
                <span>To Pay</span>
                <span className="text-base font-extrabold text-[#d32323]">
                  ₹{toPay}
                </span>
              </div>
            ) : null}
            {paymentMeta ? (
              <div className="flex justify-between gap-3">
                <span>Payment</span>
                <span className="font-medium text-[#281c20]">
                  {paymentMeta.label.split(" / ")[0]}
                </span>
              </div>
            ) : null}
            {locality ? (
              <div className="flex justify-between gap-3">
                <span>Locality</span>
                <span className="font-medium text-[#281c20]">{locality}</span>
              </div>
            ) : null}
            {slotMeta ? (
              <div className="flex justify-between gap-3">
                <span>Slot</span>
                <span className="font-medium text-[#281c20]">{slotMeta.time}</span>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onDone}
          className="w-full rounded-lg bg-[#d32323] px-5 py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] sm:w-auto"
        >
          Back to Home
        </button>
        <Link
          to="/products"
          className="w-full rounded-lg border border-[#eddee1] bg-white px-5 py-2.5 text-center text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] sm:w-auto"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
