import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import OrdersEmpty from "@/components/admin/orders/OrdersEmpty";
import OrdersTable from "@/components/admin/orders/OrdersTable";
import {
  getAllOrders,
  updateOrderFulfillmentStatus,
} from "@/api-services/order.service";

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getAllOrders();
      setOrders(response?.data || []);
    } catch (error) {
      console.error(
        "GET ALL ORDERS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to load orders"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleFulfillmentStatusChange = async (
    orderId,
    nextStatus,
    previousStatus,
  ) => {
    if (!orderId || nextStatus === previousStatus) return;

    setUpdatingOrderId(orderId);

    // Optimistic UI — revert on error
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, fulfillmentStatus: nextStatus }
          : order,
      ),
    );

    try {
      const response = await updateOrderFulfillmentStatus(orderId, {
        fulfillmentStatus: nextStatus,
      });

      const updated = response?.data;

      setOrders((prev) =>
        prev.map((order) => {
          if (order.id !== orderId) return order;

          return {
            ...order,
            fulfillmentStatus:
              updated?.fulfillmentStatus || nextStatus,
            paymentStatus: updated?.paymentStatus || order.paymentStatus,
          };
        }),
      );

      toast.success(
        response?.message || "Fulfillment status updated successfully",
      );
    } catch (error) {
      console.error(
        "UPDATE ORDER FULFILLMENT STATUS API ERROR............",
        error.response?.data || error.message,
      );

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, fulfillmentStatus: previousStatus }
            : order,
        ),
      );

      toast.error(
        getApiErrorMessage(error, "Failed to update fulfillment status"),
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <section className="w-full min-w-0">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Track and update fulfillment for every customer order.
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading orders...</p>
      ) : orders.length === 0 ? (
        <OrdersEmpty />
      ) : (
        <OrdersTable
          orders={orders}
          updatingOrderId={updatingOrderId}
          onFulfillmentStatusChange={handleFulfillmentStatusChange}
        />
      )}
    </section>
  );
}
