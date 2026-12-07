import { FiChevronDown } from "react-icons/fi";

import { cn } from "@/lib/utils";

export const FULFILLMENT_STATUS_OPTIONS = [
  { value: "placed", label: "Order Placed" },
  { value: "cut", label: "Sanitized Cut" },
  { value: "packed", label: "Chilled Pack" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const formatOrderDate = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

// Orders table — status select updates fulfillment via parent handler
export default function OrdersTable({
  orders,
  updatingOrderId,
  onFulfillmentStatusChange,
}) {
  return (
    <div className="mt-8 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse">
          <thead className="border-b border-border bg-surface">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Order
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Date
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Customer
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Items
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Amount
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Payment
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Fulfillment
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const isUpdating = updatingOrderId === order.id;
              const customerName =
                order.customer?.fullName ||
                order.customer?.phoneNumber ||
                order.customer?.email ||
                "—";

              return (
                <tr
                  key={order.id}
                  className="border-b border-border last:border-0 hover:bg-surface/50"
                >
                  <td className="px-6 py-5">
                    <p className="font-semibold tracking-wide text-foreground">
                      {order.orderNumber}
                    </p>
                  </td>
                  <td className="px-6 py-5 text-sm text-muted-foreground">
                    {formatOrderDate(order.createdAt)}
                  </td>
                  <td className="max-w-[200px] px-6 py-5">
                    <p className="truncate font-medium text-foreground">
                      {customerName}
                    </p>
                    {order.customer?.phoneNumber ? (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {order.customer.phoneNumber}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-6 py-5 text-foreground">{order.itemCount}</td>
                  <td className="px-6 py-5 font-medium text-foreground">
                    ₹{order.amountPayable}
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm capitalize text-foreground">
                      {order.selectedPaymentMethod || "—"}
                    </p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {order.paymentStatus || "—"}
                    </p>
                  </td>
                  <td className="px-6 py-5">
                    <div className="relative min-w-[180px]">
                      <select
                        value={order.fulfillmentStatus || "placed"}
                        disabled={isUpdating}
                        onChange={(event) =>
                          onFulfillmentStatusChange?.(
                            order.id,
                            event.target.value,
                            order.fulfillmentStatus,
                          )
                        }
                        className={cn(
                          "h-10 w-full appearance-none rounded-lg border border-border bg-background py-2 pl-3 pr-9 text-sm text-foreground outline-none",
                          "focus:border-primary disabled:cursor-not-allowed disabled:opacity-60",
                        )}
                        aria-label={`Fulfillment status for ${order.orderNumber}`}
                      >
                        {FULFILLMENT_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <FiChevronDown
                        size={14}
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
