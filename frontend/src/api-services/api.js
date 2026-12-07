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

export const categoryEndpoints = {
  GET_ACTIVE_CATEGORIES_API: BASE_URL + "/categories",
  GET_ALL_CATEGORIES_API: BASE_URL + "/categories/all",
  CREATE_CATEGORY_API: BASE_URL + "/categories",
  UPDATE_CATEGORY_API: (id) => BASE_URL + `/categories/${id}`,
  DEACTIVATE_CATEGORY_API: (id) => BASE_URL + `/categories/${id}/deactivate`,
};

export const productEndpoints = {
  GET_ACTIVE_PRODUCTS_API: BASE_URL + "/products",
  GET_PRODUCT_BY_SLUG_API: (slug) => BASE_URL + `/products/${slug}`,
  GET_ALL_PRODUCTS_API: BASE_URL + "/products/all",
  CREATE_PRODUCT_API: BASE_URL + "/products",
  UPDATE_PRODUCT_API: (id) => BASE_URL + `/products/${id}`,
  DEACTIVATE_PRODUCT_API: (id) => BASE_URL + `/products/${id}/deactivate`,
};

export const orderEndpoints = {
  CREATE_ORDER_API: BASE_URL + "/orders",
  GET_MY_ORDERS_API: BASE_URL + "/orders",
  GET_ORDER_BY_ID_API: (id) => BASE_URL + `/orders/${id}`,
  GET_ALL_ORDERS_API: BASE_URL + "/orders/all",
  UPDATE_ORDER_FULFILLMENT_STATUS_API: (id) =>
    BASE_URL + `/orders/${id}/fulfillment-status`,
};

export const paymentEndpoints = {
  CREATE_RAZORPAY_ORDER_API: BASE_URL + "/payments/razorpay/order",
  VERIFY_RAZORPAY_PAYMENT_API: BASE_URL + "/payments/razorpay/verify",
};
