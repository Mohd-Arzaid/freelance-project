import {
  getPaymentMeta,
  getSlotMeta,
} from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import { cn } from "@/lib/utils";

/**
 * CheckoutOrderSummary
 * Elite sticky bill — thumbs, packaging, delivery chips, trust.
 */
export default function CheckoutOrderSummary({
  items = [],
  subtotal = 0,
  couponCode = "",
  address = null,
  slot = "",
  payment = "",
  emphasizeTotal = false,
}) {
  const bill = computeCartBill({ subtotal, couponCode });
  const slotMeta = slot ? getSlotMeta(slot) : null;
  const paymentMeta = payment ? getPaymentMeta(payment) : null;
  const hasDeliveryChips = Boolean(
    address?.locality || slotMeta || paymentMeta,
  );

  return (
    <aside className="h-fit rounded-2xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.06)] lg:sticky lg:top-24">
      <h2 className="text-lg font-bold text-[#281c20]">Order Summary</h2>

      <ul className="mt-4 max-h-56 space-y-3 overflow-y-auto">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3">
            <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-[#f4eaeb]">
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  className="size-full object-cover"
                />
              ) : null}
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-medium text-[#281c20]">
                {item.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                {item.selectedCut ? (
                  <span className="rounded-md bg-[#fff0f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#d32323]">
                    {item.selectedCut}
                  </span>
                ) : null}
                <span className="text-xs text-[#594950]">× {item.quantity}</span>
              </div>
            </div>

            <span className="shrink-0 text-sm font-semibold text-[#281c20]">
              ₹{item.price * item.quantity}
            </span>
          </li>
        ))}
      </ul>

      {hasDeliveryChips ? (
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#f2f2f2] pt-3">
          {address?.locality ? (
            <span className="rounded-full bg-[#fff0f2] px-2.5 py-1 text-[11px] font-semibold text-[#d32323]">
              {address.locality}
            </span>
          ) : null}
          {slotMeta ? (
            <span className="rounded-full bg-[#fff0f2] px-2.5 py-1 text-[11px] font-semibold text-[#d32323]">
              {slotMeta.time}
            </span>
          ) : null}
          {paymentMeta ? (
            <span className="rounded-full bg-[#fff0f2] px-2.5 py-1 text-[11px] font-semibold text-[#d32323]">
              {paymentMeta.label.split(" / ")[0]}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-[#594950]">
          <span>Subtotal</span>
          <span>₹{bill.subtotal}</span>
        </div>
        {bill.discount > 0 ? (
          <div className="flex justify-between text-[#2e7d32]">
            <span>Discount</span>
            <span>−₹{bill.discount}</span>
          </div>
        ) : null}
        <div className="flex justify-between text-[#594950]">
          <span>Delivery</span>
          <span
            className={cn(
              bill.deliveryFee === 0 && "font-semibold text-[#2e7d32]",
            )}
          >
            {bill.deliveryFee === 0 ? "FREE" : `₹${bill.deliveryFee}`}
          </span>
        </div>
        <div className="flex justify-between text-[#594950]">
          <span>Hygiene Packaging</span>
          <span className="font-semibold text-[#2e7d32]">
            {bill.packagingLabel}
          </span>
        </div>
        <div className="flex justify-between border-t border-[#eddee1] pt-3 text-base font-extrabold text-[#281c20]">
          <span>To Pay</span>
          <span
            className={cn(
              "text-[#d32323]",
              emphasizeTotal && "text-lg sm:text-xl",
            )}
          >
            ₹{bill.toPay}
          </span>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-[#fff7f8] p-3 text-xs leading-relaxed text-[#594950]">
        Cut after order
        <br />
        Hygienic packing
        <br />
        Hyderabad delivery
      </div>
    </aside>
  );
}
