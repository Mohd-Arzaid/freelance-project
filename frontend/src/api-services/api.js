const BASE_URL = import.meta.env.VITE_API_URL;

export const authEndpoints = {
  SEND_OTP_API: BASE_URL + "/user/send-otp",
  VERIFY_OTP_API: BASE_URL + "/user/verify-otp",
};
