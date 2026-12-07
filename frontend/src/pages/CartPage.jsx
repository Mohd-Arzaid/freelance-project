import { useState } from "react";
import { Link } from "react-router-dom";

import CartDeliveryProgress from "@/components/cart/CartDeliveryProgress";
import CartEmpty from "@/components/cart/CartEmpty";
import CartLineItem from "@/components/cart/CartLineItem";
import CartSummary from "@/components/cart/CartSummary";
import FrontendLayout from "@/pages/FrontendLayout";
import { useCartStore } from "@/store/cart.store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const [couponCode, setCouponCode] = useState("");

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (items.length === 0) {
    return (
      <FrontendLayout>
        <CartEmpty />
      </FrontendLayout>
    );
  }

  return (
    <FrontendLayout>
      <section className="py-8 sm:py-10" aria-labelledby="cartPageTitle">
        {/* Shop-style red crumb */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1
              id="cartPageTitle"
              className="text-xl font-semibold text-foreground sm:text-2xl"
            >
              Your Cart
            </h1>
            <p className="mt-1 text-sm text-[#594950]">
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          <nav
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="transition hover:underline">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Cart</span>
          </nav>
        </div>

        {/* Delivery progress */}
        <div className="mb-5">
          <CartDeliveryProgress
            subtotal={subtotal}
            couponCode={couponCode}
          />
        </div>

        {/* Items + summary */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,0.9fr)] lg:gap-8">
          <div className="rounded-2xl border border-[#eddee1] bg-white px-4 shadow-[0_8px_24px_rgba(40,28,32,0.04)] sm:px-5">
            {items.map((item) => (
              <CartLineItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </div>

          <CartSummary
            subtotal={subtotal}
            couponCode={couponCode}
            onApplyCoupon={setCouponCode}
          />
        </div>
      </section>
    </FrontendLayout>
  );
}
