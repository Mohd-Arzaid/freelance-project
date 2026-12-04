import axios from "axios";
import { productEndpoints } from "./api";

const { GET_ALL_PRODUCTS_API } = productEndpoints;

export const getAllProducts = async () => {
  const response = await axios.get(GET_ALL_PRODUCTS_API, {
    withCredentials: true,
  });

  console.log("GET ALL PRODUCTS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch products");
  }

  return response.data;
};
