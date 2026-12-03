const BASE_URL = import.meta.env.VITE_API_URL;

export const authEndpoints = {
  SEND_OTP_API: BASE_URL + "/auth/send-otp",
  VERIFY_OTP_API: BASE_URL + "/auth/verify-otp",
  ADMIN_LOGIN_API: BASE_URL + "/auth/admin/login",
  LOGOUT_API: BASE_URL + "/auth/logout",
};

export const profileEndpoints = {
  GET_MY_PROFILE_API: BASE_URL + "/profile/my-profile",
  UPDATE_PROFILE_API: BASE_URL + "/profile",
};

export const addressEndpoints = {
  GET_ADDRESSES_API: BASE_URL + "/addresses",
  CREATE_ADDRESS_API: BASE_URL + "/addresses",
  GET_ADDRESS_BY_ID_API: (id) => BASE_URL + `/addresses/${id}`,
  UPDATE_ADDRESS_API: (id) => BASE_URL + `/addresses/${id}`,
  DELETE_ADDRESS_API: (id) => BASE_URL + `/addresses/${id}`,
};
