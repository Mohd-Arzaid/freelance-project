import "dotenv/config";
import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { User } from "../models/user.model.js";
import {
  placeEliteOrder,
  PlaceEliteOrderError,
} from "../utils/placeEliteOrder.helper.js";

const results = [];
const ok = (name, pass, detail = "") => {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"} | ${name}${detail ? ` — ${detail}` : ""}`);
};

const addressSnapshot = {
  fullName: "Stock Smoke",
  phoneNumber: "9876543210",
  street: "Test Street Lane",
  deliveryLocality: "Hyderabad",
  pincode: "500033",
};

const buildInput = (lines) => ({
  items: lines.map((line) => ({
    product: String(line.product._id),
    packQuantity: line.packQuantity,
    selectedCuttingStyle: "Standard",
    productNameAtOrderTime: line.product.name,
    pricePerPackAtOrderTime: line.product.price,
  })),
  deliveryAddressSnapshot: addressSnapshot,
  selectedDeliverySlot: "evening",
  selectedPaymentMethod: "cod",
  appliedCouponCode: "",
});

await mongoose.connect(process.env.MONGO_URI);

let customer = await User.findOne({ role: "customer" });
if (!customer) {
  customer = await User.create({
    fullName: "Stock Smoke Customer",
    email: `stock_smoke_${Date.now()}@test.local`,
    role: "customer",
  });
}
const customerId = String(customer._id);

const products = await Product.find({ isActive: true, stock: { $gte: 5 } })
  .sort({ stock: -1 })
  .limit(2);

if (products.length < 2) {
  throw new Error("Need at least 2 active products with stock >= 5");
}

const [productA, productB] = products;
const stockA0 = productA.stock;
const stockB0 = productB.stock;

// --- 1) B out of stock at precheck: A must stay unchanged, no order ---
await Product.updateOne({ _id: productB._id }, { $set: { stock: 0 } });
const ordersBeforePrecheck = await Order.countDocuments({ customer: customerId });

let precheckFailed = false;
try {
  await placeEliteOrder({
    customerId,
    orderInput: buildInput([
      { product: productA, packQuantity: 1 },
      { product: productB, packQuantity: 1 },
    ]),
    paymentStatus: "pending",
  });
} catch (error) {
  precheckFailed = error instanceof PlaceEliteOrderError;
}

const productAAfterPrecheck = await Product.findById(productA._id);
const productBAfterPrecheck = await Product.findById(productB._id);
const ordersAfterPrecheck = await Order.countDocuments({ customer: customerId });

ok(
  "precheck fail: A stock unchanged",
  precheckFailed && productAAfterPrecheck.stock === stockA0,
  `A ${stockA0}→${productAAfterPrecheck.stock}`,
);
ok(
  "precheck fail: no new order",
  ordersAfterPrecheck === ordersBeforePrecheck,
  `orders ${ordersBeforePrecheck}→${ordersAfterPrecheck}`,
);

// restore B for next tests
await Product.updateOne({ _id: productB._id }, { $set: { stock: stockB0 } });

// --- 2) Mid-reserve fail: mock 2nd findOneAndUpdate → null; A must be compensated ---
const freshA = await Product.findById(productA._id);
const freshB = await Product.findById(productB._id);
const stockA1 = freshA.stock;
const stockB1 = freshB.stock;

const originalFindOneAndUpdate = Product.findOneAndUpdate.bind(Product);
let reserveCall = 0;
Product.findOneAndUpdate = async function stockSmokeFindOneAndUpdate(...args) {
  reserveCall += 1;
  if (reserveCall === 2) {
    return null;
  }
  return originalFindOneAndUpdate(...args);
};

let midFail = false;
let midMessage = "";
try {
  await placeEliteOrder({
    customerId,
    orderInput: buildInput([
      { product: freshA, packQuantity: 1 },
      { product: freshB, packQuantity: 1 },
    ]),
    paymentStatus: "pending",
  });
} catch (error) {
  midFail = error instanceof PlaceEliteOrderError;
  midMessage = error.message || "";
} finally {
  Product.findOneAndUpdate = originalFindOneAndUpdate;
}

const productAAfterMid = await Product.findById(productA._id);
const productBAfterMid = await Product.findById(productB._id);

ok(
  "mid-reserve fail: A stock restored (compensate)",
  midFail && productAAfterMid.stock === stockA1,
  `A ${stockA1}→${productAAfterMid.stock} msg=${midMessage}`,
);
ok(
  "mid-reserve fail: B stock unchanged",
  productBAfterMid.stock === stockB1,
  `B ${stockB1}→${productBAfterMid.stock}`,
);

// --- 3) Same product two lines overselling aggregated stock ---
const oversellStock = 3;
await Product.updateOne({ _id: productA._id }, { $set: { stock: oversellStock } });
const aBeforeOversell = (await Product.findById(productA._id)).stock;

let oversellFailed = false;
try {
  await placeEliteOrder({
    customerId,
    orderInput: buildInput([
      { product: productA, packQuantity: 2 },
      { product: productA, packQuantity: 2 },
    ]),
    paymentStatus: "pending",
  });
} catch (error) {
  oversellFailed = error instanceof PlaceEliteOrderError;
}

const aAfterOversell = (await Product.findById(productA._id)).stock;
ok(
  "same-product oversell: reject + stock untouched",
  oversellFailed && aAfterOversell === aBeforeOversell,
  `stock ${aBeforeOversell}→${aAfterOversell}`,
);

// restore A/B to healthy stock for happy path
await Product.updateOne({ _id: productA._id }, { $set: { stock: Math.max(stockA0, 5) } });
await Product.updateOne({ _id: productB._id }, { $set: { stock: Math.max(stockB0, 5) } });

const happyA = await Product.findById(productA._id);
const happyB = await Product.findById(productB._id);
const happyA0 = happyA.stock;
const happyB0 = happyB.stock;

const placed = await placeEliteOrder({
  customerId,
  orderInput: buildInput([
    { product: happyA, packQuantity: 1 },
    { product: happyB, packQuantity: 1 },
  ]),
  paymentStatus: "pending",
});

const afterHappyA = await Product.findById(productA._id);
const afterHappyB = await Product.findById(productB._id);

ok(
  "happy path: order created",
  Boolean(placed?.orderNumber),
  `order=${placed?.orderNumber}`,
);
ok(
  "happy path: stock decremented",
  afterHappyA.stock === happyA0 - 1 && afterHappyB.stock === happyB0 - 1,
  `A ${happyA0}→${afterHappyA.stock}, B ${happyB0}→${afterHappyB.stock}`,
);

// restore original-ish stocks (best effort)
await Product.updateOne({ _id: productA._id }, { $set: { stock: stockA0 } });
await Product.updateOne({ _id: productB._id }, { $set: { stock: stockB0 } });

await mongoose.disconnect();

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} passed`);
if (failed.length) process.exit(1);
