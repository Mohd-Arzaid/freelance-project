export const CHECKOUT_SLOTS = [
  {
    id: "morning",
    icon: "morning",
    label: "Dawn Fresh Next Morning",
    time: "8:00 AM – 12:00 PM",
    hint: "Best for seafood pre-book and early cooks",
  },
  {
    id: "express",
    icon: "express",
    label: "30-Minute Priority Express",
    time: "Within ~30 minutes",
    hint: "Subject to locality and order size",
  },
  {
    id: "evening",
    icon: "evening",
    label: "Evening Cooking Slot",
    time: "4:00 PM – 7:00 PM",
    hint: "Ideal for dinner prep",
  },
];

export const CHECKOUT_PAY_METHODS = [
  {
    id: "upi",
    icon: "upi",
    label: "UPI / GPay / PhonePe / Paytm",
    hint: "Pay instantly after confirmation",
  },
  {
    id: "cod",
    icon: "cod",
    label: "Cash / UPI on Delivery",
    hint: "Pay when your order arrives",
  },
  {
    id: "card",
    icon: "card",
    label: "Card / Net Banking",
    hint: "Pay securely with card or net banking",
  },
];

export const CHECKOUT_STEPPER_STEPS = [
  { id: 1, label: "Address" },
  { id: 2, label: "Delivery Slot" },
  { id: 3, label: "Payment" },
];

export const CHECKOUT_PAYMENT_FORM_ID = "checkout-payment-form";

export const LAST_ORDER_STORAGE_KEY = "elite-nonveg-last-order";
export const PENDING_RAZORPAY_VERIFY_KEY = "elite-nonveg-pending-rz-verify";
export const LAST_ORDER_MAX_AGE_MS = 2 * 60 * 60 * 1000;

export function createEmptyAddressForm() {
  return {
    fullName: "",
    phoneNumber: "",
    street: "",
    locality: "",
    pincode: "",
  };
}

export function generateOrderId() {
  return `ELT-${Math.floor(10000 + Math.random() * 90000)}`;
}

export function getSlotMeta(slotId) {
  return CHECKOUT_SLOTS.find((slot) => slot.id === slotId) || CHECKOUT_SLOTS[0];
}

export function getPaymentMeta(paymentId) {
  return (
    CHECKOUT_PAY_METHODS.find((method) => method.id === paymentId) ||
    CHECKOUT_PAY_METHODS[0]
  );
}

export function mapSavedAddressToForm(address) {
  if (!address) return createEmptyAddressForm();

  return {
    fullName: address.fullName || "",
    phoneNumber: address.phoneNumber || "",
    street: [address.street, address.landmark].filter(Boolean).join(", "),
    locality: String(address.city || "").trim(),
    pincode: address.pincode || "",
  };
}
