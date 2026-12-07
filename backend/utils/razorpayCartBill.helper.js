import { Product } from "../models/product.model.js";
import { computeOrderBill } from "./orderBill.helper.js";

// Shared cart → server bill / paise for create + verify Razorpay flows.
// Client line prices are never trusted — DB price × packQuantity only.

export class RazorpayCartBillError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "RazorpayCartBillError";
    this.statusCode = statusCode;
  }
}

/**
 * computeRazorpayCartBill
 * @param {Array<{ product: string, packQuantity: number }>} requestedLineItems
 * @param {string} [appliedCouponCode]
 * @returns {Promise<{ amountInPaise: number, serverBillBreakdown: object }>}
 */
export const computeRazorpayCartBill = async (
  requestedLineItems,
  appliedCouponCode = "",
) => {
  const productIds = requestedLineItems.map((line) => line.product);
  const productsFromDatabase = await Product.find({
    _id: { $in: productIds },
  });
  const productById = new Map(
    productsFromDatabase.map((product) => [String(product._id), product]),
  );

  let itemsSubtotal = 0;

  for (const requestedLine of requestedLineItems) {
    const product = productById.get(String(requestedLine.product));

    if (!product || !product.isActive) {
      throw new RazorpayCartBillError(
        `Product unavailable: ${requestedLine.product}`,
      );
    }

    if (product.stock < requestedLine.packQuantity) {
      throw new RazorpayCartBillError(
        `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
      );
    }

    itemsSubtotal += product.price * requestedLine.packQuantity;
  }

  const serverBillBreakdown = computeOrderBill({
    itemsSubtotal,
    appliedCouponCode,
  });

  if (serverBillBreakdown.amountPayable < 1) {
    throw new RazorpayCartBillError("Order amount must be at least ₹1");
  }

  const amountInPaise = Math.round(serverBillBreakdown.amountPayable * 100);

  return {
    amountInPaise,
    serverBillBreakdown,
  };
};
