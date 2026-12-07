import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import {
  createOrderSchema,
  updateOrderFulfillmentStatusSchema,
} from "../validators/order.validator.js";
import {
  placeEliteOrder,
  PlaceEliteOrderError,
} from "../utils/placeEliteOrder.helper.js";

// Shared order payload for create / detail
export const formatOrderResponse = (order) => ({
  id: order._id,
  orderNumber: order.orderNumber,
  customer: order.customer,
  items: order.items,
  deliveryAddressSnapshot: order.deliveryAddressSnapshot,
  linkedSavedAddress: order.linkedSavedAddress,
  selectedDeliverySlot: order.selectedDeliverySlot,
  selectedPaymentMethod: order.selectedPaymentMethod,
  paymentStatus: order.paymentStatus,
  fulfillmentStatus: order.fulfillmentStatus,
  billBreakdown: order.billBreakdown,
  appliedCouponCode: order.appliedCouponCode,
  razorpayOrderId: order.razorpayOrderId || "",
  razorpayPaymentId: order.razorpayPaymentId || "",
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

// LIST CARD SUMMARY
// Purpose -> My Orders list pe halka payload (full items/address nahi)
// Example: { orderNumber: "ELT-12345", amountPayable: 480, itemCount: 3 }
const formatOrderListItem = (order) => {
  const itemCount = Array.isArray(order.items)
    ? order.items.reduce(
        (sum, line) => sum + (Number(line.packQuantity) || 0),
        0,
      )
    : 0;

  return {
    id: order._id,
    orderNumber: order.orderNumber,
    fulfillmentStatus: order.fulfillmentStatus,
    paymentStatus: order.paymentStatus,
    selectedDeliverySlot: order.selectedDeliverySlot,
    selectedPaymentMethod: order.selectedPaymentMethod,
    amountPayable: order.billBreakdown?.amountPayable ?? 0,
    itemCount,
    createdAt: order.createdAt,
  };
};

// ADMIN LIST SUMMARY
// Purpose -> getAllOrders cards: list fields + customer kaun hai
// Example: { orderNumber: "ELT-12345", customer: { fullName, phoneNumber } }
const formatAdminOrderListItem = (order) => {
  const base = formatOrderListItem(order);
  const customerDoc = order.customer;

  // populate ke baad customer object hota hai; warna sirf ObjectId / null
  const customerSummary =
    customerDoc && typeof customerDoc === "object" && customerDoc._id
      ? {
          id: customerDoc._id,
          fullName: customerDoc.fullName || "",
          email: customerDoc.email || "",
          phoneNumber: customerDoc.phoneNumber || "",
        }
      : null;

  return {
    ...base,
    customer: customerSummary,
  };
};

export const createOrder = async (req, res) => {
  try {
    // 1. Validate request body (shape + client bill self-consistency)
    const validationResult = createOrderSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const customerId = req.user.userId;
    const { selectedPaymentMethod } = validationResult.data;

    // 2. Online methods isi route pe nahi — pehle Razorpay Checkout + verify
    // kyunki bina pay ke stock lock / pending order ban sakta hai
    // Example: selectedPaymentMethod "upi" → 400, COD OK
    if (
      selectedPaymentMethod === "upi" ||
      selectedPaymentMethod === "card"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Online payment must complete via Razorpay checkout before placing the order",
      });
    }

    // 3. COD place — pending + stock via shared helper
    const createdOrder = await placeEliteOrder({
      customerId,
      orderInput: validationResult.data,
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: formatOrderResponse(createdOrder),
    });
  } catch (error) {
    if (error instanceof PlaceEliteOrderError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// GET MY ORDERS
// Purpose -> Logged-in customer ke saare orders, newest pehle
// IDOR safe: sirf req.user.userId se filter — body/query userId trust nahi
// Empty list [] OK — 404 nahi (abhi koi order na ho toh bhi success)
export const getMyOrders = async (req, res) => {
  try {
    // 1. Customer id JWT se
    const customerId = req.user.userId;

    // 2. Index { customer: 1, createdAt: -1 } use hota hai
    // Example: User A ke 5 orders → newest ELT pehle
    const orders = await Order.find({ customer: customerId }).sort({
      createdAt: -1,
    });

    // 3. Summary cards return
    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: orders.map(formatOrderListItem),
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// GET ALL ORDERS (admin only — route pe isAdmin)
// Purpose -> Panel pe saari customers ki orders, newest pehle
// getMyOrders se farq: koi customer filter nahi + customer populate
// Example: Admin dekhe ELT-12345 → customer "Rahul" phone ...
export const getAllOrders = async (req, res) => {
  try {
    // 1. Saari orders + lean customer fields (password kabhi nahi)
    const orders = await Order.find()
      .populate("customer", "fullName email phoneNumber")
      .sort({ createdAt: -1 });

    // 2. Admin list cards (summary + customer)
    // Empty [] bhi 200 — abhi orders na hon toh bhi success
    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      data: orders.map(formatAdminOrderListItem),
    });
  } catch (error) {
    console.error("Get all orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// GET ORDER BY ID
// Purpose -> Ek order ka full detail (items + address + bill)
// Ownership check: _id + customer dono match hone chahiye
// Example: dusre user ka orderId → 404 (IDOR block)
export const getOrderById = async (req, res) => {
  try {
    // 1. Param validate
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order id",
      });
    }

    const customerId = req.user.userId;

    // 2. Sirf apna order
    const order = await Order.findOne({ _id: orderId, customer: customerId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 3. Full detail
    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      data: formatOrderResponse(order),
    });
  } catch (error) {
    console.error("Get order by id error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// UPDATE FULFILLMENT STATUS (admin only — route pe isAdmin)
// Purpose -> Customer tracker move karna: placed → cut → packed → out_for_delivery → delivered
// Example: Admin body { fulfillmentStatus: "cut" } → order Sanitized Cut pe
export const updateOrderFulfillmentStatus = async (req, res) => {
  try {
    // 1. orderId param validate
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order id",
      });
    }

    // 2. Body Zod — sirf allowed enum values
    const validationResult = updateOrderFulfillmentStatusSchema.safeParse(
      req.body,
    );

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const { fulfillmentStatus } = validationResult.data;

    // 3. Order fetch — admin kisi bhi customer ka order update kar sakta hai
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 4. Status set
    order.fulfillmentStatus = fulfillmentStatus;

    // 5. COD + delivered → cash collect ho gaya, payment paid mark karo
    // UPI/card pe yeh auto-change nahi (gateway baad mein)
    if (
      fulfillmentStatus === "delivered" &&
      order.selectedPaymentMethod === "cod"
    ) {
      order.paymentStatus = "paid";
    }

    // 6. Save
    await order.save();

    // 7. Updated order return
    return res.status(200).json({
      success: true,
      message: "Order fulfillment status updated successfully",
      data: formatOrderResponse(order),
    });
  } catch (error) {
    console.error("Update order fulfillment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
