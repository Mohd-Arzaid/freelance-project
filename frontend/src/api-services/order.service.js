import axios from "axios";
import { orderEndpoints } from "./api";

const { CREATE_ORDER_API, GET_MY_ORDERS_API, GET_ORDER_BY_ID_API } =
  orderEndpoints;

export const createOrder = async (data) => {
  const response = await axios.post(CREATE_ORDER_API, data, {
    withCredentials: true,
  });

  console.log("CREATE ORDER API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to place order");
  }

  return response.data;
};

export const getMyOrders = async () => {
  const response = await axios.get(GET_MY_ORDERS_API, {
    withCredentials: true,
  });

  console.log("GET MY ORDERS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch orders");
  }

  return response.data;
};

export const getOrderById = async (orderId) => {
  const response = await axios.get(GET_ORDER_BY_ID_API(orderId), {
    withCredentials: true,
  });

  console.log("GET ORDER BY ID API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch order");
  }

  return response.data;
};
