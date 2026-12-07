import {
  FREE_DELIVERY_THRESHOLD,
  computeCartBill,
} from "@/components/cart/cart-pricing";
import { cn } from "@/lib/utils";

/**
 * CartDeliveryProgress
 * Elite cream free-delivery meter.
 */
export default function CartDeliveryProgress({ subtotal, couponCode = "" }) {
  const bill = computeCartBill({ subtotal, couponCode });

  const message = bill.freeDeliveryUnlocked
    ? "You've unlocked FREE delivery!"
    : `Add ₹${bill.remainingForFree} more for free delivery`;

  return (
    <div className="rounded-xl bg-[#fcf6ec] px-4 py-3">
      <p className="text-sm font-medium text-[#875a13]">{message}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/80">
        <div
          className={cn(
            "h-full rounded-full bg-linear-to-r from-[#f77f00] to-[#40916c] transition-[width] duration-300",
          )}
          style={{ width: `${bill.progressPercent}%` }}
          role="progressbar"
          aria-valuenow={bill.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Free delivery progress toward ₹${FREE_DELIVERY_THRESHOLD}`}
        />
      </div>
    </div>
  );
}
