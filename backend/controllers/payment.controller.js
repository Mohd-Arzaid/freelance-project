import crypto from "crypto";
import { Product } from "../models/product.model.js";
import razorpayInstance from "../config/razorpay.js";
import { computeOrderBill } from "../utils/orderBill.helper.js";
import {
  placeEliteOrder,
  PlaceEliteOrderError,
} from "../utils/placeEliteOrder.helper.js";
import { formatOrderResponse } from "./order.controller.js";
import {
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
} from "../validators/payment.validator.js";

// Unique receipt — Razorpay max 40 ASCII chars; duplicate receipt reject hota hai
// Example: "elt_m1abc2_a3f9c1d2"
const buildRazorpayReceipt = () => {
  const timePart = Date.now().toString(36);
  const randomPart = crypto.randomBytes(4).toString("hex");
  return `elt_${timePart}_${randomPart}`.slice(0, 40);
};

// CREATE RAZORPAY ORDER
// Purpose -> Online pay (UPI/card) se pehle Razorpay pe Order banani
// Official flow: pehle Razorpay Order, Checkout baad mein order_id use karega
// Elite Mongo order + stock verify payment ke baad (alag step)
// Official: amount paise (INR subunits) mein integer hona chahiye
export const createRazorpayOrder = async (req, res) => {
  try {
    // 1. Validate request body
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

    // 2. Products load — active + stock check (client price trust mat karo)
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
        return res.status(400).json({
          success: false,
          message: `Product unavailable: ${requestedLine.product}`,
        });
      }

      // 3. Stock check — abhi hold nahi, lekin out-of-stock pe RZ order mat banao
      if (product.stock < requestedLine.packQuantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        });
      }

      // 4. Subtotal DB price se
      // Example: ₹299 × 2 packs = 598
      itemsSubtotal += product.price * requestedLine.packQuantity;
    }

    // 5. Server bill (coupon rules orderBill.helper ke saath)
    const serverBillBreakdown = computeOrderBill({
      itemsSubtotal,
      appliedCouponCode,
    });

    // Razorpay minimum ~ INR 1.00 → 100 paise
    if (serverBillBreakdown.amountPayable < 1) {
      return res.status(400).json({
        success: false,
        message: "Order amount must be at least ₹1",
      });
    }

    // 6. Paise mein amount — official Create Order API
    // Example: amountPayable 480 → 48000 paise
    const amountInPaise = Math.round(serverBillBreakdown.amountPayable * 100);

    // 7. Razorpay Order create
    const razorpayOrder = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: buildRazorpayReceipt(),
      notes: {
        customerId: String(customerId),
      },
    });

    // 8. Response — Checkout baad mein keyId + razorpayOrderId use karega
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
// Purpose -> Checkout success ke baad signature check, phir paid Elite order + stock
// Official: HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET) === signature
// Example: valid signature → paymentStatus "paid", razorpay ids store
export const verifyRazorpayPayment = async (req, res) => {
  try {
    // 1. Validate body (Razorpay triple + place-order fields, no client bill)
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

    // 2. Signature verify — spoofed "paid" POST block
    const signaturePayload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signaturePayload)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Invalid signature.",
      });
    }

    // 3. Paid Elite order + stock (same helper as COD path)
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
  } catch (error) {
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
