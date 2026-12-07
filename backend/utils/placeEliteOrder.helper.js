import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { Address } from "../models/address.model.js";
import {
  computeOrderBill,
  generateEliteOrderNumber,
} from "./orderBill.helper.js";

// PLACE ELITE ORDER HELPER
// Purpose -> COD createOrder aur Razorpay verify dono same persist + stock path use karein
// kyunki duplicate stock/race logic bug ka source ban sakta hai
// Example: paymentStatus "pending" (COD) ya "paid" (UPI verify ke baad)

export class PlaceEliteOrderError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "PlaceEliteOrderError";
    this.statusCode = statusCode;
  }
}

const createOrderWithUniqueOrderNumber = async (orderPayload) => {
  const maxAttempts = 5;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await Order.create({
        ...orderPayload,
        orderNumber: generateEliteOrderNumber(),
      });
    } catch (error) {
      const isDuplicateOrderNumber =
        error?.code === 11000 && error?.keyPattern?.orderNumber;

      if (!isDuplicateOrderNumber || attempt === maxAttempts) {
        throw error;
      }
    }
  }

  throw new Error("Failed to generate a unique order number");
};

/**
 * placeEliteOrder
 * @param {object} params
 * @param {string} params.customerId
 * @param {object} params.orderInput - validated create-order fields (no billBreakdown required)
 * @param {"pending"|"paid"} params.paymentStatus
 * @param {string} [params.razorpayOrderId]
 * @param {string} [params.razorpayPaymentId]
 */
export const placeEliteOrder = async ({
  customerId,
  orderInput,
  paymentStatus = "pending",
  razorpayOrderId = "",
  razorpayPaymentId = "",
}) => {
  const {
    items: requestedLineItems,
    deliveryAddressSnapshot,
    linkedSavedAddress,
    selectedDeliverySlot,
    selectedPaymentMethod,
    appliedCouponCode,
  } = orderInput;

  // 1. Saved address ownership check
  let verifiedLinkedSavedAddress = null;

  if (linkedSavedAddress) {
    if (!mongoose.Types.ObjectId.isValid(linkedSavedAddress)) {
      throw new PlaceEliteOrderError("Invalid saved address id");
    }

    const savedAddress = await Address.findOne({
      _id: linkedSavedAddress,
      user: customerId,
    });

    if (!savedAddress) {
      throw new PlaceEliteOrderError("Saved address not found", 404);
    }

    verifiedLinkedSavedAddress = savedAddress._id;
  }

  // 2. Products — active + stock + cutting style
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
      throw new PlaceEliteOrderError(
        `Product unavailable: ${requestedLine.productNameAtOrderTime || requestedLine.product}`,
      );
    }

    if (product.stock < requestedLine.packQuantity) {
      throw new PlaceEliteOrderError(
        `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
      );
    }

    const selectedCuttingStyle =
      requestedLine.selectedCuttingStyle || "Standard";
    const hasCuttingOptions = Array.isArray(product.cuttingOptions)
      ? product.cuttingOptions.length > 0
      : false;

    if (
      hasCuttingOptions &&
      selectedCuttingStyle !== "Standard" &&
      !product.cuttingOptions.includes(selectedCuttingStyle)
    ) {
      throw new PlaceEliteOrderError(
        `Invalid cutting style "${selectedCuttingStyle}" for ${product.name}`,
      );
    }

    // Snapshot DB se — client price/name trust mat karo
    resolvedOrderLineItems.push({
      product: product._id,
      productNameAtOrderTime: product.name,
      productImageAtOrderTime: product.image || "",
      selectedCuttingStyle,
      pricePerPackAtOrderTime: product.price,
      packQuantity: requestedLine.packQuantity,
    });
  }

  // 3. Server bill
  const itemsSubtotal = resolvedOrderLineItems.reduce(
    (sum, line) => sum + line.pricePerPackAtOrderTime * line.packQuantity,
    0,
  );
  const serverBillBreakdown = computeOrderBill({
    itemsSubtotal,
    appliedCouponCode,
  });

  // 4. Persist order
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
    paymentStatus,
    fulfillmentStatus: "placed",
    billBreakdown: {
      itemsSubtotal: serverBillBreakdown.itemsSubtotal,
      discount: serverBillBreakdown.discount,
      deliveryFee: serverBillBreakdown.deliveryFee,
      hygienePackagingFee: serverBillBreakdown.hygienePackagingFee,
      amountPayable: serverBillBreakdown.amountPayable,
    },
    appliedCouponCode: serverBillBreakdown.appliedCouponCode,
    razorpayOrderId: razorpayOrderId || "",
    razorpayPaymentId: razorpayPaymentId || "",
  });

  // 5. Stock decrement — race ho toh order rollback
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
    throw new PlaceEliteOrderError(
      stockError.message ||
        "Could not reserve stock for this order. Please try again.",
    );
  }

  return createdOrder;
};
