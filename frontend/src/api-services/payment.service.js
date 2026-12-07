import axios from "axios";
import { paymentEndpoints } from "./api";

const { CREATE_RAZORPAY_ORDER_API, VERIFY_RAZORPAY_PAYMENT_API } =
  paymentEndpoints;

export const createRazorpayOrder = async (data) => {
  const response = await axios.post(CREATE_RAZORPAY_ORDER_API, data, {
    withCredentials: true,
  });

  console.log("CREATE RAZORPAY ORDER API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(
      response?.data?.message || "Failed to create Razorpay order",
    );
  }

  return response.data;
};

export const verifyRazorpayPayment = async (data) => {
  const response = await axios.post(VERIFY_RAZORPAY_PAYMENT_API, data, {
    withCredentials: true,
  });

  console.log("VERIFY RAZORPAY PAYMENT API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(
      response?.data?.message || "Failed to verify Razorpay payment",
    );
  }

  return response.data;
};
