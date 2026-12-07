import "dotenv/config";
import crypto from "crypto";
import mongoose from "mongoose";
import { Product } from "../models/product.model.js";

const API = "http://localhost:5000/api/v1";
let cookie = "";

const req = async (path, body) => {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
  const set = res.headers.getSetCookie?.() || [];
  if (set.length) cookie = set.map((s) => s.split(";")[0]).join("; ");
  return { status: res.status, data: await res.json() };
};

await mongoose.connect(process.env.MONGO_URI);
const product = await Product.findOne({ isActive: true, stock: { $gte: 1 } });
if (!product) throw new Error("No product");

await req("/auth/admin/login", {
  email: "admin@gmail.com",
  password: "admin123",
});

const create = await req("/payments/razorpay/order", {
  items: [{ product: String(product._id), packQuantity: 1 }],
  appliedCouponCode: "",
});

if (create.status !== 200) {
  console.error(create.data);
  process.exit(1);
}

const rz = create.data.data;
const payId = `pay_browser_${Date.now()}`;
const sig = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(`${rz.razorpayOrderId}|${payId}`)
  .digest("hex");

const pending = {
  razorpay_order_id: rz.razorpayOrderId,
  razorpay_payment_id: payId,
  razorpay_signature: sig,
  verifyPayload: {
    items: [
      {
        product: String(product._id),
        packQuantity: 1,
        selectedCuttingStyle: "Standard",
        productNameAtOrderTime: product.name,
        pricePerPackAtOrderTime: product.price,
      },
    ],
    deliveryAddressSnapshot: {
      fullName: "Browser Smoke",
      phoneNumber: "9876543210",
      street: "Test Street Lane",
      deliveryLocality: "Hyderabad",
      pincode: "500033",
    },
    selectedDeliverySlot: "evening",
    selectedPaymentMethod: "card",
    appliedCouponCode: "",
  },
  paymentMethod: "card",
  fallbackBill: {
    subtotal: rz.billBreakdown.itemsSubtotal,
    discount: rz.billBreakdown.discount,
    deliveryFee: rz.billBreakdown.deliveryFee,
    toPay: rz.billBreakdown.amountPayable,
  },
  validatedAddress: {
    fullName: "Browser Smoke",
    phoneNumber: "9876543210",
    street: "Test Street Lane",
    locality: "Hyderabad",
    pincode: "500033",
  },
  validatedSlot: "evening",
  couponCode: "",
  selectedSavedId: "",
  savedAt: Date.now(),
};

const lastOrder = {
  orderId: "ELT-HYDRATE-TEST",
  createdAt: Date.now(),
  items: [
    {
      id: "x",
      name: product.name,
      image: "",
      price: product.price,
      selectedCut: "Standard",
      quantity: 1,
    },
  ],
  bill: {
    subtotal: pending.fallbackBill.subtotal,
    discount: 0,
    deliveryFee: pending.fallbackBill.deliveryFee,
    toPay: pending.fallbackBill.toPay,
  },
  address: pending.validatedAddress,
  slot: "evening",
  payment: "card",
  couponCode: "",
};

console.log(JSON.stringify({ pending, lastOrder }));
await mongoose.disconnect();
