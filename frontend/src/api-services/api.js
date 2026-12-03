const BASE_URL = import.meta.env.VITE_API_URL;

export const authEndpoints = {
  SEND_OTP_API: BASE_URL + "/auth/send-otp",
  VERIFY_OTP_API: BASE_URL + "/auth/verify-otp",
  LOGOUT_API: BASE_URL + "/auth/logout",
};

export const profileEndpoints = {
  GET_MY_PROFILE_API: BASE_URL + "/profile/my-profile",
  UPDATE_PROFILE_API: BASE_URL + "/profile",
};
