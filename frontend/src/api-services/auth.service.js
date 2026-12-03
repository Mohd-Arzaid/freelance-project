import axios from "axios";
import { authEndpoints } from "./api";

const { SEND_OTP_API, VERIFY_OTP_API, ADMIN_LOGIN_API, LOGOUT_API } =
  authEndpoints;

export const sendOtp = async (data) => {
  const response = await axios.post(SEND_OTP_API, data, {
    withCredentials: true,
  });

  console.log("SEND OTP API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to send OTP");
  }

  return response.data;
};

export const verifyOtp = async (data) => {
  const response = await axios.post(VERIFY_OTP_API, data, {
    withCredentials: true,
  });

  console.log("VERIFY OTP API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to verify OTP");
  }

  return response.data;
};

export const adminLogin = async (data) => {
  const response = await axios.post(ADMIN_LOGIN_API, data, {
    withCredentials: true,
  });

  console.log("ADMIN LOGIN API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to login as admin");
  }

  return response.data;
};

export const logout = async () => {
  const response = await axios.post(
    LOGOUT_API,
    {},
    {
      withCredentials: true,
    },
  );

  console.log("LOGOUT API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to logout");
  }

  return response.data;
};
