import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import FrontendLayout from "@/pages/FrontendLayout";
import {
  getPaymentMeta,
  getSlotMeta,
} from "@/components/checkout/checkout-constants";
import { getOrderById } from "@/api-services/order.service";
import { cn } from "@/lib/utils";

const TRACKER_STEPS = [
  { id: "placed", label: "Order Placed" },
  { id: "cut", label: "Sanitized Cut" },
  { id: "packed", label: "Chilled Pack" },
  { id: "out_for_delivery", label: "Out for Delivery" },
  { id: "delivered", label: "Delivered" },
];

const FULFILLMENT_ORDER = TRACKER_STEPS.map((step) => step.id);

const getTrackerState = (fulfillmentStatus, stepId) => {
  if (fulfillmentStatus === "cancelled") {
    return stepId === "placed" ? "completed" : "idle";
  }

  const currentIndex = FULFILLMENT_ORDER.indexOf(fulfillmentStatus);
  const stepIndex = FULFILLMENT_ORDER.indexOf(stepId);

  if (currentIndex < 0 || stepIndex < 0) return "idle";
  if (stepIndex < currentIndex) return "completed";
  if (stepIndex === currentIndex) return "active";
  return "idle";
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

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!orderId) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setNotFound(false);

      try {
        const response = await getOrderById(orderId);
        if (cancelled) return;
        setOrder(response?.data || null);
        if (!response?.data) setNotFound(true);
      } catch (error) {
        console.error(
          "GET ORDER BY ID API ERROR............",
          error.response?.data || error.message,
        );
        if (!cancelled) {
          if (error.response?.status === 404) {
            setNotFound(true);
          } else {
            toast.error(
              error.response?.data?.message ||
                error.message ||
                "Failed to load order",
            );
          }
          setOrder(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const slotMeta = useMemo(
    () =>
      order?.selectedDeliverySlot
        ? getSlotMeta(order.selectedDeliverySlot)
        : null,
    [order?.selectedDeliverySlot],
  );

  const paymentMeta = useMemo(
    () =>
      order?.selectedPaymentMethod
        ? getPaymentMeta(order.selectedPaymentMethod)
        : null,
    [order?.selectedPaymentMethod],
  );

  const bill = order?.billBreakdown;

  return (
    <FrontendLayout>
      <section className="py-8 sm:py-10" aria-labelledby="orderDetailTitle">
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1
              id="orderDetailTitle"
              className="text-xl font-semibold text-foreground sm:text-2xl"
            >
              Order details
            </h1>
            <p className="mt-1 text-sm text-[#594950]">
              {order?.orderNumber
                ? `Order ${order.orderNumber}`
                : "Fresh cut journey"}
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
            <Link to="/orders" className="transition hover:underline">
              Orders
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Detail</span>
          </nav>
        </div>

        {isLoading ? (
          <p className="py-16 text-center text-sm text-[#594950]">
            Loading order...
          </p>
        ) : notFound || !order ? (
          <div className="rounded-3xl border border-[#eddee1] bg-white px-6 py-16 text-center shadow-[0_8px_24px_rgba(40,28,32,0.05)]">
            <h2 className="text-xl font-extrabold text-[#281c20]">
              Order not found
            </h2>
            <p className="mt-2 text-sm text-[#594950]">
              This order may not exist or belongs to another account.
            </p>
            <Link
              to="/orders"
              className="mt-6 inline-flex text-sm font-semibold text-[#d32323] hover:underline"
            >
              Back to My Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold tracking-wider text-[#d32323] uppercase">
                    Order number
                  </p>
                  <p className="mt-1 text-xl font-extrabold tracking-wide text-[#281c20]">
                    {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#594950]">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>
                {order.fulfillmentStatus === "cancelled" ? (
                  <span className="rounded-full bg-[#f2f2f2] px-3 py-1 text-xs font-bold text-[#8a7a7e] uppercase">
                    Cancelled
                  </span>
                ) : null}
              </div>

              {/* Fulfillment tracker */}
              <div
                className="mt-6 rounded-2xl border border-[#eddee1] bg-[#fdf6f6] p-4"
                aria-label="Order progress"
              >
                <div className="flex items-start justify-between gap-1">
                  {TRACKER_STEPS.map((stage, index) => {
                    const state = getTrackerState(
                      order.fulfillmentStatus,
                      stage.id,
                    );
                    return (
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
                                getTrackerState(
                                  order.fulfillmentStatus,
                                  TRACKER_STEPS[index - 1].id,
                                ) === "idle"
                                  ? "bg-[#eddee1]"
                                  : "bg-[#d32323]",
                              )}
                            />
                          ) : (
                            <span className="flex-1" />
                          )}
                          <span
                            className={cn(
                              "grid size-3 shrink-0 rounded-full",
                              state === "completed" && "bg-[#d32323]",
                              state === "active" &&
                                "bg-[#d32323] ring-4 ring-[#ffe0e5]",
                              state === "idle" && "bg-[#eddee1]",
                            )}
                          />
                          {index < TRACKER_STEPS.length - 1 ? (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-0.5 flex-1",
                                state === "completed"
                                  ? "bg-[#d32323]"
                                  : "bg-[#eddee1]",
                              )}
                            />
                          ) : (
                            <span className="flex-1" />
                          )}
                        </div>
                        <span className="mt-2 max-w-18 text-center text-[10px] font-medium leading-tight text-[#594950] sm:text-xs">
                          {stage.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
              <h2 className="text-lg font-bold text-[#281c20]">Items</h2>
              <ul className="mt-4 space-y-3">
                {(order.items || []).map((line, index) => (
                  <li
                    key={`${line.product}-${line.selectedCuttingStyle}-${index}`}
                    className="flex items-start gap-3 border-b border-[#f2f2f2] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-[#f4eaeb]">
                      {line.productImageAtOrderTime ? (
                        <img
                          src={line.productImageAtOrderTime}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#281c20]">
                        {line.productNameAtOrderTime}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-[#fff0f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#d32323]">
                          {line.selectedCuttingStyle}
                        </span>
                        <span className="text-xs text-[#594950]">
                          × {line.packQuantity}
                        </span>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-[#281c20]">
                      ₹{line.pricePerPackAtOrderTime * line.packQuantity}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Delivery */}
              <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
                <h2 className="text-lg font-bold text-[#281c20]">Delivery</h2>
                <div className="mt-3 space-y-2 text-sm text-[#594950]">
                  <p className="font-semibold text-[#281c20]">
                    {order.deliveryAddressSnapshot?.fullName}
                  </p>
                  <p>{order.deliveryAddressSnapshot?.phoneNumber}</p>
                  <p>{order.deliveryAddressSnapshot?.street}</p>
                  <p>
                    {[
                      order.deliveryAddressSnapshot?.deliveryLocality,
                      order.deliveryAddressSnapshot?.pincode,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {slotMeta ? (
                    <p className="pt-2 text-[#d32323]">
                      {slotMeta.label} — {slotMeta.time}
                    </p>
                  ) : null}
                  {paymentMeta ? (
                    <p>
                      Payment:{" "}
                      <span className="font-medium text-[#281c20]">
                        {paymentMeta.label}
                      </span>
                      {" · "}
                      <span className="capitalize">{order.paymentStatus}</span>
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Bill */}
              <div className="rounded-3xl border border-[#eddee1] bg-white p-5 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
                <h2 className="text-lg font-bold text-[#281c20]">Bill</h2>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-[#594950]">
                    <span>Subtotal</span>
                    <span>₹{bill?.itemsSubtotal ?? 0}</span>
                  </div>
                  {(bill?.discount || 0) > 0 ? (
                    <div className="flex justify-between text-[#2e7d32]">
                      <span>Discount</span>
                      <span>−₹{bill.discount}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between text-[#594950]">
                    <span>Delivery</span>
                    <span
                      className={cn(
                        bill?.deliveryFee === 0 &&
                          "font-semibold text-[#2e7d32]",
                      )}
                    >
                      {bill?.deliveryFee === 0
                        ? "FREE"
                        : `₹${bill?.deliveryFee ?? 0}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#eddee1] pt-3 text-base font-extrabold text-[#281c20]">
                    <span>To Pay</span>
                    <span className="text-[#d32323]">
                      ₹{bill?.amountPayable ?? 0}
                    </span>
                  </div>
                  {order.appliedCouponCode ? (
                    <p className="text-xs text-[#2e7d32]">
                      Coupon {order.appliedCouponCode} applied
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <Link
              to="/orders"
              className="inline-flex text-sm font-semibold text-[#d32323] hover:underline"
            >
              ← Back to My Orders
            </Link>
          </div>
        )}
      </section>
    </FrontendLayout>
  );
}
