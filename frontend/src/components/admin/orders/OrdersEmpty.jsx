import { FiShoppingBag } from "react-icons/fi";

// Empty admin orders state
export default function OrdersEmpty() {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-background px-6 py-16 text-center sm:px-10">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface text-primary">
        <FiShoppingBag size={28} />
      </span>

      <h2 className="mt-5 text-xl font-semibold text-foreground">
        No orders yet
      </h2>
      <p className="mt-2 text-sm text-muted-foreground sm:text-base">
        When customers place orders, they will show up here for fulfillment.
      </p>
    </div>
  );
}
