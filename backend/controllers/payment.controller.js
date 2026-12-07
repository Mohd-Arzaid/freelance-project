import crypto from "crypto";
import { Order } from "../models/order.model.js";
import razorpayInstance from "../config/razorpay.js";
import {
  placeEliteOrder,
  PlaceEliteOrderError,
} from "../utils/placeEliteOrder.helper.js";
import {
  computeRazorpayCartBill,
  RazorpayCartBillError,
} from "../utils/razorpayCartBill.helper.js";
import { formatOrderResponse } from "./order.controller.js";
import {
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
} from "../validators/payment.validator.js";

// Unique receipt — Razorpay max 40 ASCII chars; duplicate receipt reject hota hai
const buildRazorpayReceipt = () => {
  const timePart = Date.now().toString(36);
  const randomPart = crypto.randomBytes(4).toString("hex");
  return `elt_${timePart}_${randomPart}`.slice(0, 40);
};

const signaturesMatch = (expectedHex, providedHex) => {
  const expected = Buffer.from(String(expectedHex || ""), "utf8");
  const provided = Buffer.from(String(providedHex || ""), "utf8");

  if (expected.length === 0 || expected.length !== provided.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, provided);
};

const isDuplicateRazorpayKeyError = (error) => {
  if (error?.code !== 11000) return false;
  const keyPattern = error.keyPattern || {};
  return Boolean(keyPattern.razorpayPaymentId || keyPattern.razorpayOrderId);
};

const findOrderByRazorpayIds = async ({
  razorpayPaymentId,
  razorpayOrderId,
}) => {
  if (razorpayPaymentId) {
    const byPayment = await Order.findOne({ razorpayPaymentId });
    if (byPayment) return byPayment;
  }

  if (razorpayOrderId) {
    return Order.findOne({ razorpayOrderId });
  }

  return null;
};

// CREATE RAZORPAY ORDER
// Purpose -> Online pay se pehle Razorpay pe Order; amount DB cart se
export const createRazorpayOrder = async (req, res) => {
  try {
    const validationResult = createRazorpayOrderSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const customerId = req.user.userId;
    const { items: requestedLineItems, appliedCouponCode } =
      validationResult.data;

    const { amountInPaise, serverBillBreakdown } =
      await computeRazorpayCartBill(requestedLineItems, appliedCouponCode);

    const razorpayOrder = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: buildRazorpayReceipt(),
      notes: {
        customerId: String(customerId),
        amountInPaise: String(amountInPaise),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Razorpay order created successfully",
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        billBreakdown: {
          itemsSubtotal: serverBillBreakdown.itemsSubtotal,
          discount: serverBillBreakdown.discount,
          deliveryFee: serverBillBreakdown.deliveryFee,
          hygienePackagingFee: serverBillBreakdown.hygienePackagingFee,
          amountPayable: serverBillBreakdown.amountPayable,
          appliedCouponCode: serverBillBreakdown.appliedCouponCode,
        },
      },
    });
  } catch (error) {
    if (error instanceof RazorpayCartBillError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create Razorpay order error:", error);

    return res.status(500).json({
      success: false,
      message:
        error?.error?.description ||
        error.message ||
        "Could not create Razorpay order",
    });
  }
};

// VERIFY RAZORPAY PAYMENT
// HMAC + fetch RZ order + customer/amount bind + idempotent place
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const validationResult = verifyRazorpayPaymentSchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validationResult.error.issues.map((issue) => issue.message),
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      ...orderInput
    } = validationResult.data;

    const customerId = req.user.userId;

    // 1. Signature verify (constant-time)
    const signaturePayload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signaturePayload)
      .digest("hex");

    if (!signaturesMatch(expectedSignature, razorpay_signature)) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Invalid signature.",
      });
    }

    // 2. Idempotency — same payment/order already placed
    const existingOrder = await findOrderByRazorpayIds({
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
    });

    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: "Payment already verified. Returning existing order.",
        data: formatOrderResponse(existingOrder),
      });
    }

    // 3. Fetch Razorpay order (source of truth for amount + notes)
    let razorpayOrder;
    try {
      razorpayOrder = await razorpayInstance.orders.fetch(razorpay_order_id);
    } catch (fetchError) {
      console.error("Razorpay orders.fetch error:", fetchError);
      return res.status(400).json({
        success: false,
        message: "Could not load Razorpay order for verification.",
      });
    }

    if (!razorpayOrder?.id) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order not found.",
      });
    }

    // 4. Customer bind
    const notesCustomerId = String(razorpayOrder.notes?.customerId || "");
    if (!notesCustomerId || notesCustomerId !== String(customerId)) {
      return res.status(403).json({
        success: false,
        message: "Payment does not belong to this account.",
      });
    }

    // 5. Notes amount defense-in-depth (when present from create)
    const notesAmountInPaise = razorpayOrder.notes?.amountInPaise;
    if (
      notesAmountInPaise !== undefined &&
      notesAmountInPaise !== null &&
      String(notesAmountInPaise) !== "" &&
      Number(notesAmountInPaise) !== Number(razorpayOrder.amount)
    ) {
      return res.status(400).json({
        success: false,
        message: "Razorpay order notes amount mismatch.",
      });
    }

    // 6. Cart bind — recompute verify body cart; must match paid RZ amount
    const { amountInPaise } = await computeRazorpayCartBill(
      orderInput.items,
      orderInput.appliedCouponCode,
    );

    if (Number(razorpayOrder.amount) !== amountInPaise) {
      return res.status(400).json({
        success: false,
        message:
          "Payment amount does not match this cart. Please retry checkout.",
      });
    }

    // 7. Place paid Elite order
    try {
      const createdOrder = await placeEliteOrder({
        customerId,
        orderInput,
        paymentStatus: "paid",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
      });

      return res.status(201).json({
        success: true,
        message: "Payment verified and order placed successfully",
        data: formatOrderResponse(createdOrder),
      });
    } catch (placeError) {
      // Race: another request won the unique index — return that order
      if (isDuplicateRazorpayKeyError(placeError)) {
        const racedOrder = await findOrderByRazorpayIds({
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id,
        });

        if (racedOrder) {
          return res.status(200).json({
            success: true,
            message: "Payment already verified. Returning existing order.",
            data: formatOrderResponse(racedOrder),
          });
        }
      }

      throw placeError;
    }
  } catch (error) {
    if (error instanceof RazorpayCartBillError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    if (error instanceof PlaceEliteOrderError) {
      return res.status(error.statusCode || 400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Verify Razorpay payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
