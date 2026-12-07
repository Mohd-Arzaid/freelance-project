import loadRazorpayCheckout from "@/lib/loadRazorpayCheckout";

// Open Razorpay Standard Checkout modal
// Resolves with { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Rejects on script fail / dismiss / payment.failed
export default async function openRazorpayCheckout({
  key,
  amount,
  currency = "INR",
  orderId,
  prefill = {},
  description = "Elite Nonveg order",
}) {
  const loaded = await loadRazorpayCheckout();

  if (!loaded || !window.Razorpay) {
    throw new Error("Razorpay Checkout failed to load. Please try again.");
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const paymentObject = new window.Razorpay({
      key,
      amount,
      currency,
      order_id: orderId,
      name: "Elite Nonveg",
      description,
      prefill: {
        name: prefill.name || "",
        email: prefill.email || "",
        contact: prefill.contact || "",
      },
      theme: {
        color: "#d32323",
      },
      handler(response) {
        settled = true;
        resolve(response);
      },
      modal: {
        ondismiss() {
          if (settled) return;
          settled = true;
          reject(new Error("Payment cancelled"));
        },
      },
    });

    paymentObject.on("payment.failed", (response) => {
      if (settled) return;
      settled = true;
      const message =
        response?.error?.description ||
        response?.error?.reason ||
        "Payment failed";
      reject(new Error(message));
    });

    paymentObject.open();
  });
}
