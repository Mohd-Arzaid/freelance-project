import { computeCartBill } from "@/components/cart/cart-pricing";
import { cn } from "@/lib/utils";

/**
 * CheckoutOrderSummary
 * Sticky mini bill — reuse cart pricing.
 */
export default function CheckoutOrderSummary({
  items = [],
  subtotal = 0,
  couponCode = "",
}) {
  const bill = computeCartBill({ subtotal, couponCode });

  return (
    <aside className="h-fit rounded-2xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.06)] lg:sticky lg:top-24">
      <h2 className="text-lg font-bold text-[#281c20]">Order Summary</h2>

      <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto text-sm">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-3 border-b border-[#f2f2f2] pb-2 last:border-0"
          >
            <span className="min-w-0 text-[#594950]">
              <span className="line-clamp-1 font-medium text-[#281c20]">
                {item.name}
              </span>
              <span className="mt-0.5 block text-xs">
                {item.selectedCut} × {item.quantity}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-[#281c20]">
              ₹{item.price * item.quantity}
            </span>
          </li>
        ))}
      </ul>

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
            className={cn(bill.deliveryFee === 0 && "font-semibold text-[#2e7d32]")}
          >
            {bill.deliveryFee === 0 ? "FREE" : `₹${bill.deliveryFee}`}
          </span>
        </div>
        <div className="flex justify-between border-t border-[#eddee1] pt-3 text-base font-extrabold text-[#281c20]">
          <span>To Pay</span>
          <span className="text-[#d32323]">₹{bill.toPay}</span>
        </div>
      </div>
    </aside>
  );
}
