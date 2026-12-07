import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronRight, FiPackage } from "react-icons/fi";
import toast from "react-hot-toast";

import FrontendLayout from "@/pages/FrontendLayout";
import { getMyOrders } from "@/api-services/order.service";
import { cn } from "@/lib/utils";

const FULFILLMENT_LABELS = {
  placed: "Order Placed",
  cut: "Sanitized Cut",
  packed: "Chilled Pack",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatOrderDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const response = await getMyOrders();
        if (cancelled) return;
        setOrders(response?.data || []);
      } catch (error) {
        console.error(
          "GET MY ORDERS API ERROR............",
          error.response?.data || error.message,
        );
        if (!cancelled) {
          toast.error(
            error.response?.data?.message ||
              error.message ||
              "Failed to load orders",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <FrontendLayout>
      <section className="py-8 sm:py-10" aria-labelledby="ordersPageTitle">
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1
              id="ordersPageTitle"
              className="text-xl font-semibold text-foreground sm:text-2xl"
            >
              My Orders
            </h1>
            <p className="mt-1 text-sm text-[#594950]">
              Track fresh cuts from place to delivery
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
            <Link to="/profile" className="transition hover:underline">
              Profile
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Orders</span>
          </nav>
        </div>

        {isLoading ? (
          <p className="py-16 text-center text-sm text-[#594950]">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-3xl border border-[#eddee1] bg-white px-6 py-16 text-center shadow-[0_8px_24px_rgba(40,28,32,0.05)]">
            <div className="grid size-20 place-items-center rounded-full bg-[#fff0f2] text-[#d32323]">
              <FiPackage size={36} aria-hidden="true" />
            </div>
            <h2 className="mt-6 text-xl font-extrabold text-[#281c20]">
              No orders yet
            </h2>
            <p className="mt-2 max-w-sm text-sm text-[#594950]">
              Place your first order from today&apos;s menu and it will show up
              here.
            </p>
            <Link
              to="/products"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-lg bg-[#d32323] px-7 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c]"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  to={`/orders/${order.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-[#eddee1] bg-white p-4 shadow-[0_8px_24px_rgba(40,28,32,0.04)] transition hover:border-[#d32323] sm:p-5"
                >
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff0f2] text-[#d32323]">
                    <FiPackage size={20} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-extrabold tracking-wide text-[#d32323]">
                        {order.orderNumber}
                      </p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                          order.fulfillmentStatus === "cancelled"
                            ? "bg-[#f2f2f2] text-[#8a7a7e]"
                            : order.fulfillmentStatus === "delivered"
                              ? "bg-[#e8f5e9] text-[#2e7d32]"
                              : "bg-[#fff0f2] text-[#d32323]",
                        )}
                      >
                        {FULFILLMENT_LABELS[order.fulfillmentStatus] ||
                          order.fulfillmentStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#594950]">
                      {formatOrderDate(order.createdAt)}
                      {" · "}
                      {order.itemCount}{" "}
                      {order.itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <p className="text-base font-extrabold text-[#281c20]">
                      ₹{order.amountPayable}
                    </p>
                    <FiChevronRight
                      className="text-[#8a7a7e]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </FrontendLayout>
  );
}
