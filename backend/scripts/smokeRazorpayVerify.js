import "dotenv/config";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { User } from "../models/user.model.js";
import { computeRazorpayCartBill } from "../utils/razorpayCartBill.helper.js";

const API = "http://localhost:5000/api/v1";
const jar = { cookie: "" };

const request = async (path, { method = "GET", body, cookie } = {}) => {
  const headers = { "Content-Type": "application/json" };
  const c = cookie ?? jar.cookie;
  if (c) headers.Cookie = c;

  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const setCookie = res.headers.getSetCookie?.() || [];
  if (setCookie.length) {
    jar.cookie = setCookie.map((s) => s.split(";")[0]).join("; ");
  }

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const sign = (orderId, paymentId) =>
  crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} | ${name}${detail ? ` — ${detail}` : ""}`);
};

const lineItem = (product, packQuantity) => ({
  product: String(product._id),
  packQuantity,
  selectedCuttingStyle: "Standard",
  productNameAtOrderTime: product.name,
  pricePerPackAtOrderTime: product.price,
});

const addressSnapshot = {
  fullName: "Smoke Test",
  phoneNumber: "9876543210",
  street: "Test Street",
  deliveryLocality: "Hyderabad",
  pincode: "500033",
};

await mongoose.connect(process.env.MONGO_URI);

const product = await Product.findOne({ isActive: true, stock: { $gte: 2 } });
if (!product) {
  throw new Error("Need active product with stock >= 2");
}

const bill1 = await computeRazorpayCartBill(
  [{ product: String(product._id), packQuantity: 1 }],
  "",
);
ok("helper cart bill", bill1.amountInPaise >= 100, `paise=${bill1.amountInPaise}`);

const login = await request("/auth/admin/login", {
  method: "POST",
  body: { email: "admin@gmail.com", password: "admin123" },
});
ok("admin login", login.status === 200 && Boolean(jar.cookie), `status=${login.status}`);
const adminCookie = jar.cookie;
const cookieName = adminCookie.split("=")[0];

const create = await request("/payments/razorpay/order", {
  method: "POST",
  body: {
    items: [{ product: String(product._id), packQuantity: 1 }],
    appliedCouponCode: "",
  },
});
ok(
  "create razorpay order",
  create.status === 200 && Boolean(create.data?.data?.razorpayOrderId),
  `status=${create.status} id=${create.data?.data?.razorpayOrderId}`,
);

const rzOrderId = create.data?.data?.razorpayOrderId;
const fakePayId = `pay_smoke_${Date.now()}`;

const badSig = await request("/payments/razorpay/verify", {
  method: "POST",
  body: {
    razorpay_order_id: rzOrderId,
    razorpay_payment_id: fakePayId,
    razorpay_signature: "deadbeef",
    items: [lineItem(product, 1)],
    deliveryAddressSnapshot: addressSnapshot,
    selectedDeliverySlot: "evening",
    selectedPaymentMethod: "card",
    appliedCouponCode: "",
  },
});
ok(
  "invalid signature → 400",
  badSig.status === 400 && /signature|invalid/i.test(badSig.data?.message || ""),
  `status=${badSig.status} msg=${badSig.data?.message}`,
);

const baseOrderBody = () => ({
  razorpay_order_id: rzOrderId,
  razorpay_payment_id: fakePayId,
  razorpay_signature: sign(rzOrderId, fakePayId),
  items: [lineItem(product, 1)],
  deliveryAddressSnapshot: addressSnapshot,
  selectedDeliverySlot: "evening",
  selectedPaymentMethod: "card",
  appliedCouponCode: "",
});

const tampered = await request("/payments/razorpay/verify", {
  method: "POST",
  body: {
    ...baseOrderBody(),
    items: [lineItem(product, 2)],
  },
});
ok(
  "tampered cart amount mismatch → 400",
  tampered.status === 400 && /amount|cart/i.test(tampered.data?.message || ""),
  `status=${tampered.status} msg=${tampered.data?.message}`,
);

const happy = await request("/payments/razorpay/verify", {
  method: "POST",
  body: baseOrderBody(),
});
ok(
  "happy verify → 201 paid order",
  happy.status === 201 && happy.data?.data?.paymentStatus === "paid",
  `status=${happy.status} order=${happy.data?.data?.orderNumber}`,
);

const orderNumber = happy.data?.data?.orderNumber;
const replay = await request("/payments/razorpay/verify", {
  method: "POST",
  body: baseOrderBody(),
});
ok(
  "replay → 200 same order",
  replay.status === 200 && replay.data?.data?.orderNumber === orderNumber,
  `status=${replay.status} order=${replay.data?.data?.orderNumber}`,
);

const afterCount = await Order.countDocuments({ razorpayOrderId: rzOrderId });
ok("replay no duplicate rows", afterCount === 1, `count=${afterCount}`);

let customer = await User.findOne({ role: "customer", email: { $ne: null } });
if (!customer) {
  customer = await User.create({
    fullName: "Smoke Customer",
    email: `smoke_customer_${Date.now()}@test.local`,
    role: "customer",
  });
}

const customerToken = jwt.sign(
  { userId: String(customer._id), role: customer.role || "customer" },
  process.env.JWT_SECRET,
  { expiresIn: "1h" },
);

const create2 = await request("/payments/razorpay/order", {
  method: "POST",
  cookie: adminCookie,
  body: {
    items: [{ product: String(product._id), packQuantity: 1 }],
    appliedCouponCode: "",
  },
});
const rz2 = create2.data?.data?.razorpayOrderId;
const pay2 = `pay_smoke_other_${Date.now()}`;

const wrongUser = await request("/payments/razorpay/verify", {
  method: "POST",
  cookie: `${cookieName}=${customerToken}`,
  body: {
    ...baseOrderBody(),
    razorpay_order_id: rz2,
    razorpay_payment_id: pay2,
    razorpay_signature: sign(rz2, pay2),
  },
});
ok(
  "wrong user → 403",
  wrongUser.status === 403,
  `status=${wrongUser.status} msg=${wrongUser.data?.message}`,
);

jar.cookie = adminCookie;
const deliveryFee = product.price >= 499 ? 0 : 40;
const cod = await request("/orders", {
  method: "POST",
  body: {
    items: [lineItem(product, 1)],
    deliveryAddressSnapshot: {
      ...addressSnapshot,
      fullName: "COD Smoke",
    },
    selectedDeliverySlot: "evening",
    selectedPaymentMethod: "cod",
    appliedCouponCode: "",
    billBreakdown: {
      itemsSubtotal: product.price,
      discount: 0,
      deliveryFee,
      hygienePackagingFee: 0,
      amountPayable: product.price + deliveryFee,
    },
  },
});
ok(
  "COD order still works",
  cod.status === 201 && Boolean(cod.data?.data?.orderNumber),
  `status=${cod.status} order=${cod.data?.data?.orderNumber}`,
);

await mongoose.disconnect();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} passed`);
if (failed.length) process.exit(1);
