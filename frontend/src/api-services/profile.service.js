import axios from "axios";
import { profileEndpoints } from "./api";

const { GET_MY_PROFILE_API, UPDATE_PROFILE_API } = profileEndpoints;

export const getMyProfile = async ({ signal } = {}) => {
  const response = await axios.get(GET_MY_PROFILE_API, {
    withCredentials: true,
    signal,
  });

  console.log("GET MY PROFILE API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to fetch profile");
  }

  return response.data;
};

export const updateProfile = async (data) => {
  const response = await axios.patch(UPDATE_PROFILE_API, data, {
    withCredentials: true,
  });

  console.log("UPDATE PROFILE API RESPONSE............", response);

  if (!response?.data?.success) {
    throw new Error(response?.data?.message || "Failed to update profile");
  }

  return response.data;
};
