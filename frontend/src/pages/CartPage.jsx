import { Link } from "react-router-dom";
import { FiMinus, FiPackage, FiPlus, FiTrash2 } from "react-icons/fi";
import { IoBagHandleOutline } from "react-icons/io5";

import Breadcrumb from "@/components/ui/breadcrumb";
import Button from "@/components/ui/button";
import FrontendLayout from "@/pages/FrontendLayout";
import { useCartStore } from "@/store/cart.store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (items.length === 0) {
    return (
      <FrontendLayout>
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-surface">
              <IoBagHandleOutline className="text-muted-foreground" size={48} />
            </div>

            <h1 className="mt-8 text-3xl font-bold text-foreground">
              Your cart is empty
            </h1>
            <p className="mt-3 max-w-md text-muted-foreground">
              You haven&apos;t added any products yet. Browse fresh cuts and start
              your order.
            </p>

            <Link to="/products" className="mt-8">
              <Button type="button">Continue Shopping</Button>
            </Link>
          </section>
        </div>
      </FrontendLayout>
    );
  }

  return (
    <FrontendLayout>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-6xl py-12">
          <div>
            <Breadcrumb
              items={[{ label: "Home", href: "/" }, { label: "Cart" }]}
            />
            <p className="mt-2 text-muted-foreground">
              {totalItems} {totalItems === 1 ? "Item" : "Items"} in your cart
            </p>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 transition hover:shadow-sm sm:flex-row"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    className="overflow-hidden rounded-xl bg-surface"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-70 w-full object-cover sm:h-44 sm:w-36"
                      />
                    ) : (
                      <span className="flex h-70 w-full items-center justify-center text-muted-foreground sm:h-44 sm:w-36">
                        <FiPackage size={32} />
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link to={`/products/${item.slug}`}>
                        <h2 className="text-xl font-semibold text-foreground transition hover:text-primary">
                          {item.name}
                        </h2>
                      </Link>

                      <div className="mt-3 flex flex-wrap gap-2 text-sm">
                        <span className="rounded-full bg-surface px-3 py-1 text-foreground">
                          Cut: {item.selectedCut}
                        </span>
                      </div>

                      <p className="mt-5 text-2xl font-bold text-foreground">
                        ₹{item.price}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center rounded-lg border border-border">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="cursor-pointer p-3 transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Decrease quantity"
                        >
                          <FiMinus />
                        </button>
                        <span className="min-w-12 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.maxStock}
                          className="cursor-pointer p-3 transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Increase quantity"
                        >
                          <FiPlus />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <p className="text-lg font-semibold text-foreground">
                          ₹{item.price * item.quantity}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="flex cursor-pointer items-center gap-2 text-destructive transition hover:opacity-80"
                        >
                          <FiTrash2 />
                          <span className="text-sm font-medium">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
              <h2 className="text-2xl font-bold text-foreground">
                Order Summary
              </h2>

              <div className="mt-8 space-y-5">
                <div className="flex justify-between text-muted-foreground">
                  <span>Items</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>At checkout</span>
                </div>
                <div className="border-t border-border pt-5">
                  <div className="flex justify-between text-xl font-bold text-foreground">
                    <span>Total</span>
                    <span>₹{subtotal}</span>
                  </div>
                </div>
              </div>

              <Button type="button" fullWidth className="mt-8" disabled>
                Checkout coming soon
              </Button>

              <Link
                to="/products"
                className="mt-5 block text-center text-sm font-medium text-primary hover:underline"
              >
                Continue Shopping
              </Link>

              <div className="mt-8 rounded-xl bg-surface p-4 text-sm text-muted-foreground">
                Cut after order
                <br />
                Hygienic packing
                <br />
                Hyderabad delivery
              </div>
            </aside>
          </div>
        </section>
      </div>
    </FrontendLayout>
  );
}
