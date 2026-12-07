import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Address } from "../models/address.model.js";
import {
  createOrderSchema,
  updateOrderFulfillmentStatusSchema,
} from "../validators/order.validator.js";
import {
  computeOrderBill,
  generateEliteOrderNumber,
} from "../utils/orderBill.helper.js";

// Shared order payload for create / detail
const formatOrderResponse = (order) => ({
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

// Unique ELT-##### banane ke liye thodi retries (duplicate key edge case)
const createOrderWithUniqueOrderNumber = async (orderPayload) => {
  const maxAttempts = 5;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await Order.create({
        ...orderPayload,
        orderNumber: generateEliteOrderNumber(),
      });
    } catch (error) {
      // 11000 = duplicate key (orderNumber unique clash)
      const isDuplicateOrderNumber =
        error?.code === 11000 && error?.keyPattern?.orderNumber;

      if (!isDuplicateOrderNumber || attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw new Error("Failed to generate a unique order number");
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
    const {
      items: requestedLineItems,
      deliveryAddressSnapshot,
      linkedSavedAddress,
      selectedDeliverySlot,
      selectedPaymentMethod,
      appliedCouponCode,
    } = validationResult.data;

    // 2. Agar saved address link hai toh verify karo — isi customer ki honi chahiye
    let verifiedLinkedSavedAddress = null;

    if (linkedSavedAddress) {
      if (!mongoose.Types.ObjectId.isValid(linkedSavedAddress)) {
        return res.status(400).json({
          success: false,
          message: "Invalid saved address id",
        });
      }

      const savedAddress = await Address.findOne({
        _id: linkedSavedAddress,
        user: customerId,
      });

      if (!savedAddress) {
        return res.status(404).json({
          success: false,
          message: "Saved address not found",
        });
      }

      verifiedLinkedSavedAddress = savedAddress._id;
    }

    // 3. Products load karo — active + stock check
    const productIds = requestedLineItems.map((line) => line.product);
    const productsFromDatabase = await Product.find({
      _id: { $in: productIds },
    });
    const productById = new Map(
      productsFromDatabase.map((product) => [String(product._id), product]),
    );

    const resolvedOrderLineItems = [];

    for (const requestedLine of requestedLineItems) {
      const product = productById.get(String(requestedLine.product));

      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Product unavailable: ${requestedLine.productNameAtOrderTime || requestedLine.product}`,
        });
      }

      if (product.stock < requestedLine.packQuantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        });
      }

      // Cutting style — agar options hain toh list mein hona chahiye (Standard hamesha OK)
      const selectedCuttingStyle = requestedLine.selectedCuttingStyle || "Standard";
      const hasCuttingOptions = Array.isArray(product.cuttingOptions)
        ? product.cuttingOptions.length > 0
        : false;

      if (
        hasCuttingOptions &&
        selectedCuttingStyle !== "Standard" &&
        !product.cuttingOptions.includes(selectedCuttingStyle)
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid cutting style "${selectedCuttingStyle}" for ${product.name}`,
        });
      }

      // 4. Snapshot DB se overwrite — client price/name trust mat karo
      resolvedOrderLineItems.push({
        product: product._id,
        productNameAtOrderTime: product.name,
        productImageAtOrderTime: product.image || "",
        selectedCuttingStyle,
        pricePerPackAtOrderTime: product.price,
        packQuantity: requestedLine.packQuantity,
      });
    }

    // 5. Server pe bill recompute (coupon rules frontend ke saath same)
    const itemsSubtotal = resolvedOrderLineItems.reduce(
      (sum, line) => sum + line.pricePerPackAtOrderTime * line.packQuantity,
      0,
    );
    const serverBillBreakdown = computeOrderBill({
      itemsSubtotal,
      appliedCouponCode,
    });

    // 6. Order create — orderNumber server generate karega
    const createdOrder = await createOrderWithUniqueOrderNumber({
      customer: customerId,
      items: resolvedOrderLineItems,
      deliveryAddressSnapshot: {
        fullName: deliveryAddressSnapshot.fullName,
        phoneNumber: deliveryAddressSnapshot.phoneNumber,
        street: deliveryAddressSnapshot.street,
        deliveryLocality: deliveryAddressSnapshot.deliveryLocality,
        pincode: deliveryAddressSnapshot.pincode || "",
      },
      linkedSavedAddress: verifiedLinkedSavedAddress,
      selectedDeliverySlot,
      selectedPaymentMethod,
      paymentStatus: "pending",
      fulfillmentStatus: "placed",
      billBreakdown: {
        itemsSubtotal: serverBillBreakdown.itemsSubtotal,
        discount: serverBillBreakdown.discount,
        deliveryFee: serverBillBreakdown.deliveryFee,
        hygienePackagingFee: serverBillBreakdown.hygienePackagingFee,
        amountPayable: serverBillBreakdown.amountPayable,
      },
      appliedCouponCode: serverBillBreakdown.appliedCouponCode,
    });

    // 7. Stock decrement — race ho toh order rollback
    try {
      for (const line of resolvedOrderLineItems) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: line.product,
            stock: { $gte: line.packQuantity },
          },
          { $inc: { stock: -line.packQuantity } },
          { new: true },
        );

        if (!updatedProduct) {
          throw new Error(
            `Stock changed for ${line.productNameAtOrderTime}. Please try again.`,
          );
        }
      }
    } catch (stockError) {
      await Order.deleteOne({ _id: createdOrder._id });

      return res.status(400).json({
        success: false,
        message:
          stockError.message ||
          "Could not reserve stock for this order. Please try again.",
      });
    }

    // 8. Success response
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: formatOrderResponse(createdOrder),
    });
  } catch (error) {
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
