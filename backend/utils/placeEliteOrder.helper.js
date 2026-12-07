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
// Stock: aggregate qty → reserve first → create order; fail pe compensate (no orphan drain)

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
 * Best-effort restock after a failed reserve/create path.
 * @param {Array<{ productId: string, qty: number }>} reserved
 */
const compensateReservedStock = async (reserved) => {
  for (const entry of reserved) {
    try {
      await Product.updateOne(
        { _id: entry.productId },
        { $inc: { stock: entry.qty } },
      );
    } catch (compensateError) {
      console.error(
        "STOCK COMPENSATE ERROR............",
        entry.productId,
        compensateError.message,
      );
    }
  }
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

  // 2. Products — active + cutting style + line snapshots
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

    resolvedOrderLineItems.push({
      product: product._id,
      productNameAtOrderTime: product.name,
      productImageAtOrderTime: product.image || "",
      selectedCuttingStyle,
      pricePerPackAtOrderTime: product.price,
      packQuantity: requestedLine.packQuantity,
    });
  }

  // 3. Aggregate qty per product (duplicate lines safe)
  const qtyByProductId = new Map();
  const nameByProductId = new Map();

  for (const line of resolvedOrderLineItems) {
    const id = String(line.product);
    qtyByProductId.set(
      id,
      (qtyByProductId.get(id) || 0) + line.packQuantity,
    );
    nameByProductId.set(id, line.productNameAtOrderTime);
  }

  // 4. Precheck aggregated stock
  for (const [productId, totalQty] of qtyByProductId) {
    const product = productById.get(productId);
    if (!product || product.stock < totalQty) {
      throw new PlaceEliteOrderError(
        `Insufficient stock for ${nameByProductId.get(productId) || productId}. Only ${product?.stock ?? 0} left.`,
      );
    }
  }

  // 5. Server bill
  const itemsSubtotal = resolvedOrderLineItems.reduce(
    (sum, line) => sum + line.pricePerPackAtOrderTime * line.packQuantity,
    0,
  );
  const serverBillBreakdown = computeOrderBill({
    itemsSubtotal,
    appliedCouponCode,
  });

  const orderPayload = {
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
  };

  // 6. Reserve stock first, then create order — any fail → compensate reserved
  const reserved = [];

  try {
    for (const [productId, totalQty] of qtyByProductId) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: productId,
          stock: { $gte: totalQty },
        },
        { $inc: { stock: -totalQty } },
        { returnDocument: "after" },
      );

      if (!updatedProduct) {
        throw new PlaceEliteOrderError(
          `Stock changed for ${nameByProductId.get(productId) || productId}. Please try again.`,
        );
      }

      reserved.push({ productId, qty: totalQty });
    }

    return await createOrderWithUniqueOrderNumber(orderPayload);
  } catch (error) {
    await compensateReservedStock(reserved);

    if (error instanceof PlaceEliteOrderError) {
      throw error;
    }

    throw error;
  }
};
