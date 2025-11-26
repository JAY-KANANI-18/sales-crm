import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { toast } from "react-toastify";

import apiClient from "../utils/apiClient";

export const useMutateData = <T, D>(url: string, options?: Record<string, unknown>, method = "POST") => {
  const token = localStorage.getItem("token");
  return useMutation<T, object, D>({
    mutationKey: [url],
    mutationFn: async (data: D) => {
      try {
        const response = await apiClient.request({
          url,
          data,
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
          method,
        });
        return response.data;
      } catch (error: unknown) {
        const axiosError = error as AxiosError & {
          response?: {
            data?: { message: string };
          };
        };

        if (axiosError.code === "ERR_NETWORK") toast.error("Please check your internet connection");
        else toast.error(axiosError?.response?.data?.message || "Something went wrong, please try again");

        // Throw the error after showing toast so it can be caught by the component
        // but won't cause duplicate toasts
        throw error;
      }
    },
    ...options,
  });
};
