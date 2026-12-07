// ORDER BILL HELPER
// Purpose -> Cart/checkout jaisi bill math server pe dubara calculate karna
// kyunki client amountPayable spoof kar sakta hai
// Example: itemsSubtotal 600 + ELITE20 → discount 120, deliveryFee 0, amountPayable 480

export const FREE_DELIVERY_THRESHOLD = 499;
export const STANDARD_DELIVERY_FEE = 40;

// Known client-side coupons (frontend cart-pricing ke saath sync)
export const ORDER_COUPONS = {
  ELITE20: { type: "percent", value: 20 },
  FREEDEL: { type: "free_delivery" },
};

/**
 * computeOrderBill
 * itemsSubtotal + optional coupon → discount, delivery, amountPayable
 */
export const computeOrderBill = ({
  itemsSubtotal = 0,
  appliedCouponCode = "",
} = {}) => {
  const normalizedCouponCode = String(appliedCouponCode || "")
    .trim()
    .toUpperCase();
  const coupon = normalizedCouponCode
    ? ORDER_COUPONS[normalizedCouponCode]
    : null;

  let discount = 0;
  let deliveryFee =
    itemsSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;

  if (coupon?.type === "percent") {
    discount = Math.round((itemsSubtotal * coupon.value) / 100);
  }

  if (coupon?.type === "free_delivery") {
    deliveryFee = 0;
  }

  const hygienePackagingFee = 0;
  const amountPayable = Math.max(
    0,
    itemsSubtotal - discount + deliveryFee + hygienePackagingFee,
  );

  return {
    itemsSubtotal,
    discount,
    deliveryFee,
    hygienePackagingFee,
    amountPayable,
    appliedCouponCode: coupon ? normalizedCouponCode : "",
  };
};

/**
 * generateEliteOrderNumber
 * Public order id for UI — Example: ELT-12345
 */
export const generateEliteOrderNumber = () => {
  const fiveDigitCode = Math.floor(10000 + Math.random() * 90000);
  return `ELT-${fiveDigitCode}`;
};
