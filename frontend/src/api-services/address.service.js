import axios from "axios";
import { addressEndpoints } from "./api";

const {
  GET_ADDRESSES_API,
  CREATE_ADDRESS_API,
  GET_ADDRESS_BY_ID_API,
  UPDATE_ADDRESS_API,
  DELETE_ADDRESS_API,
} = addressEndpoints;

export const getMyAddresses = async () => {
  const response = await axios.get(GET_ADDRESSES_API, {
    withCredentials: true,
  });

  console.log("GET MY ADDRESSES API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch addresses");
  }

  return response.data;
};

export const createAddress = async (data) => {
  const response = await axios.post(CREATE_ADDRESS_API, data, {
    withCredentials: true,
  });

  console.log("CREATE ADDRESS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to create address");
  }

  return response.data;
};

export const getAddressById = async (addressId) => {
  const response = await axios.get(GET_ADDRESS_BY_ID_API(addressId), {
    withCredentials: true,
  });

  console.log("GET ADDRESS BY ID API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch address");
  }

  return response.data;
};

export const updateAddress = async (addressId, data) => {
  const response = await axios.patch(UPDATE_ADDRESS_API(addressId), data, {
    withCredentials: true,
  });

  console.log("UPDATE ADDRESS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to update address");
  }

  return response.data;
};

export const deleteAddress = async (addressId) => {
  const response = await axios.delete(DELETE_ADDRESS_API(addressId), {
    withCredentials: true,
  });

  console.log("DELETE ADDRESS API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to delete address");
  }

  return response.data;
};
