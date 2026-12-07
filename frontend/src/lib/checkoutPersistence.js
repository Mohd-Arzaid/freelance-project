import {
  LAST_ORDER_MAX_AGE_MS,
  LAST_ORDER_STORAGE_KEY,
  PENDING_RAZORPAY_VERIFY_KEY,
} from "@/components/checkout/checkout-constants";

const readJson = (storage, key) => {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const writeJson = (storage, key, value) => {
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error("CHECKOUT PERSIST WRITE ERROR............", error.message);
    return false;
  }
};

const clearKey = (storage, key) => {
  try {
    storage.removeItem(key);
  } catch (error) {
    console.error("CHECKOUT PERSIST CLEAR ERROR............", error.message);
  }
};

export const readLastOrder = () => {
  const snapshot = readJson(localStorage, LAST_ORDER_STORAGE_KEY);
  if (!snapshot?.orderId || !snapshot?.createdAt) return null;

  if (Date.now() - Number(snapshot.createdAt) > LAST_ORDER_MAX_AGE_MS) {
    clearKey(localStorage, LAST_ORDER_STORAGE_KEY);
    return null;
  }

  return snapshot;
};

export const writeLastOrder = (snapshot) =>
  writeJson(localStorage, LAST_ORDER_STORAGE_KEY, snapshot);

export const clearLastOrder = () =>
  clearKey(localStorage, LAST_ORDER_STORAGE_KEY);

export const readPendingVerify = () => {
  const pending = readJson(sessionStorage, PENDING_RAZORPAY_VERIFY_KEY);
  if (
    !pending?.razorpay_order_id ||
    !pending?.razorpay_payment_id ||
    !pending?.razorpay_signature ||
    !pending?.verifyPayload
  ) {
    return null;
  }
  return pending;
};

export const writePendingVerify = (pending) =>
  writeJson(sessionStorage, PENDING_RAZORPAY_VERIFY_KEY, {
    ...pending,
    savedAt: pending?.savedAt || Date.now(),
  });

export const clearPendingVerify = () =>
  clearKey(sessionStorage, PENDING_RAZORPAY_VERIFY_KEY);
