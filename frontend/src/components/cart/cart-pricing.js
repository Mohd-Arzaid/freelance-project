export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;

/** Known client-side coupons (Elite parity) */
export const CART_COUPONS = {
  ELITE20: { type: "percent", value: 20 },
  FREEDEL: { type: "free_delivery" },
};

/**
 * computeCartBill
 * subtotal + optional coupon → discount, delivery, toPay.
 */
export function computeCartBill({ subtotal = 0, couponCode = "" } = {}) {
  const code = String(couponCode || "")
    .trim()
    .toUpperCase();
  const coupon = code ? CART_COUPONS[code] : null;

  let discount = 0;
  let deliveryFee =
    subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  let freeDeliveryForced = false;

  if (coupon?.type === "percent") {
    discount = Math.round((subtotal * coupon.value) / 100);
  }

  if (coupon?.type === "free_delivery") {
    deliveryFee = 0;
    freeDeliveryForced = true;
  }

  const toPay = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100),
  );
  const freeDeliveryUnlocked =
    freeDeliveryForced || subtotal >= FREE_DELIVERY_THRESHOLD;

  return {
    subtotal,
    discount,
    deliveryFee,
    packagingLabel: "FREE",
    toPay,
    remainingForFree,
    progressPercent,
    freeDeliveryUnlocked,
    couponValid: Boolean(coupon),
    couponCode: coupon ? code : "",
  };
}

export function normalizeCouponInput(value) {
  return String(value || "")
    .trim()
    .toUpperCase();
}
