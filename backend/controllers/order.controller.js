import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Address } from "../models/address.model.js";
import { createOrderSchema } from "../validators/order.validator.js";
import {
  computeOrderBill,
  generateEliteOrderNumber,
} from "../utils/orderBill.helper.js";

// Shared order payload for create / later list-detail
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
