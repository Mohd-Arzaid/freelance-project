export const CHECKOUT_LOCALITIES = [
  "Banjara Hills",
  "Jubilee Hills",
  "Madhapur",
  "Gachibowli",
  "Kondapur",
  "Charminar",
  "Secunderabad",
];

export const CHECKOUT_SLOTS = [
  {
    id: "morning",
    label: "Dawn Fresh Next Morning",
    time: "8:00 AM – 12:00 PM",
    hint: "Best for seafood pre-book and early cooks",
  },
  {
    id: "express",
    label: "30-Minute Priority Express",
    time: "Within ~30 minutes",
    hint: "Subject to locality and order size",
  },
  {
    id: "evening",
    label: "Evening Cooking Slot",
    time: "4:00 PM – 7:00 PM",
    hint: "Ideal for dinner prep",
  },
];

export const CHECKOUT_PAY_METHODS = [
  {
    id: "upi",
    label: "UPI / GPay / PhonePe / Paytm",
    hint: "Pay instantly after confirmation",
  },
  {
    id: "cod",
    label: "Cash / UPI on Delivery",
    hint: "Pay when your order arrives",
  },
  {
    id: "card",
    label: "Card / Net Banking",
    hint: "Secure card payment (preview)",
  },
];

export const CHECKOUT_STEPPER_STEPS = [
  { id: 1, label: "Address" },
  { id: 2, label: "Delivery Slot" },
  { id: 3, label: "Payment" },
];

export const LAST_ORDER_STORAGE_KEY = "elite-nonveg-last-order";

export function createEmptyAddressForm() {
  return {
    fullName: "",
    phoneNumber: "",
    street: "",
    locality: CHECKOUT_LOCALITIES[0],
    pincode: "",
  };
}

export function generateOrderId() {
  return `ELT-${Math.floor(10000 + Math.random() * 90000)}`;
}

export function mapSavedAddressToForm(address) {
  if (!address) return createEmptyAddressForm();

  const city = String(address.city || "").trim();
  const locality = CHECKOUT_LOCALITIES.includes(city)
    ? city
    : CHECKOUT_LOCALITIES[0];

  return {
    fullName: address.fullName || "",
    phoneNumber: address.phoneNumber || "",
    street: [address.street, address.landmark].filter(Boolean).join(", "),
    locality,
    pincode: address.pincode || "",
  };
}
