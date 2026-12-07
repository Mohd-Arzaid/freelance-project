import Razorpay from "razorpay";

// 1. SHARED RAZORPAY CLIENT
// Purpose -> poori app ek hi SDK instance use kare (orders create / baad mein payment verify)
// kyunki har request pe new Razorpay() banana waste + key drift risk
// Official docs (merchant PG): new Razorpay({ key_id, key_secret })
// oauthToken mat use — woh platform partners ke liye hota hai, humara case nahi
// Example: key_id = "rzp_test_xxxxxxxx" (Dashboard → Test Mode API Keys)
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export default razorpayInstance;
