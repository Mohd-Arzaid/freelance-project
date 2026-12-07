import axios from "axios";
import { orderEndpoints } from "./api";

const { CREATE_ORDER_API } = orderEndpoints;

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
